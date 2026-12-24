// Publish a finished Mysteries of the Sky episode to its YouTube channel through Postiz.
//   POSTIZ_API_KEY=... [POST_AT=<ISO time>] node scripts/mysteries-youtube-post.mjs <episode-doc-dir> <video.mp4> [thumbnail.png]
//   POSTIZ_API_KEY=... [POST_AT=<ISO time>] node scripts/mysteries-youtube-post.mjs <short.json> <short.mp4>
// A .json first argument (written by scripts/mysteries-shorts.py) supplies the Short's title and description.
// POST_AT schedules the post instead of publishing now (e.g. after YouTube's daily upload limit).
// YT_DESC_FILE uses that text file as the description verbatim (e.g. the episode's youtube.md description).
// YT_TITLE overrides the episode title (the narration's first heading) for YouTube packaging.
// YT_TAGS (comma separated) or "tags" in the .json sets the video tags.
// The description is built from the episode's narration (opening) and source ledger.
// A receipt is written next to the video; an existing receipt prevents a second post.
import { execFileSync } from 'node:child_process';
import { existsSync, openAsBlob } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';

const [docDir, video, thumbnail] = process.argv.slice(2);
const key = process.env.POSTIZ_API_KEY?.trim();
if (!docDir || !video) throw new Error('Usage: mysteries-youtube-post.mjs <episode-doc-dir> <video.mp4> [thumbnail]');
if (!key) throw new Error('Set POSTIZ_API_KEY');
const api = 'https://api.postiz.com/public/v1';
const receipt = video.replace(/\.mp4$/, '') + '.youtube.json';
if (existsSync(receipt)) {
  console.log('Already posted: ' + (await readFile(receipt, 'utf8')));
  process.exit(0);
}

async function call(path, init = {}) {
  const r = await fetch(api + path, { ...init, headers: { ...init.headers, Authorization: key }, signal: AbortSignal.timeout(path === '/upload' ? 3600000 : 600000) });
  const text = await r.text();
  if (!r.ok) throw new Error(`Postiz ${path} failed (${r.status}): ${text.slice(0, 300)}`);
  return JSON.parse(text);
}
async function upload(file, type) {
  const form = new FormData();
  form.append('file', await openAsBlob(file, { type }), basename(file).replace(/[^a-zA-Z0-9._-]/g, '_'));
  const media = await call('/upload', { method: 'POST', body: form });
  if (!media.id || !media.path) throw new Error('Upload not confirmed for ' + basename(file));
  return { id: media.id, path: media.path };
}

const short = docDir.endsWith('.json') ? JSON.parse(await readFile(docDir, 'utf8')) : undefined;
const narration = short ? '' : await readFile(join(docDir, 'narration.md'), 'utf8');
const sources = short ? '' : await readFile(join(docDir, 'sources.md'), 'utf8').catch(() => '');
const title = (short ? short.title : (process.env.YT_TITLE?.trim() || narration.split('\n')[0].replace(/^#\s*/, '').trim())).replace(/[<>]/g, '');
// YouTube chapters (key moments) from the film's own chapter marks.
const stamp = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const marks = short ? [] : JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_chapters', '-of', 'json', video], { encoding: 'utf8' })).chapters ?? [];
const chapterLines = marks.length >= 3 ? marks.map((m, i) => `${i ? stamp(Number(m.start_time)) : '0:00'} ${m.tags?.title ?? `Part ${i + 1}`}`) : [];
// The hook: the first chapter's opening sentences.
const firstChapter = narration.split(/\n## /)[1]?.split('\n').slice(1).join(' ').replace(/\*\*/g, '').trim() ?? '';
const hook = firstChapter.split(/(?<=[.?!])\s+/).slice(0, 3).join(' ');
const links = [];
for (const [, label, url] of sources.matchAll(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g))
  if (!links.some((l) => l.url === url)) links.push({ label: label.replace(/\s+/g, ' ').trim(), url });
const descFile = process.env.YT_DESC_FILE?.trim();
const tags = (short?.tags ?? process.env.YT_TAGS?.split(',') ?? []).map((t) => t.trim()).filter(Boolean).slice(0, 12);
const description = short ? short.description : descFile ? (await readFile(descFile, 'utf8')).trim()
  .replace(/>\s?(?=[\d~≈])/g, 'over ').replace(/<\s?(?=[\d~≈])/g, 'under ').replace(/->/g, '→').replace(/[<>]/g, '').slice(0, 4900) : [
  hook,
  '',
  /Ellery/.test(narration)
    ? 'Narrated by Titan, with Professor Rowan Ellery, a fictional AI presenter. Diagrams are schematic illustrations of the measurements described.'
    : 'Narrated by Titan (AI voice). Real images from NASA, ESA, ESO and other observatories; diagrams are schematic illustrations of the measurements described.',
  '',
  ...(chapterLines.length ? ['Chapters', ...chapterLines, ''] : []),
  links.length ? 'Sources' : '',
  ...links.slice(0, 20).map((l) => `${l.label} — ${l.url}`),
  '',
  'Mysteries of the Sky',
]
  .join('\n')
  // YouTube rejects descriptions containing angle brackets ("> 320 Cepheids").
  .replace(/>\s?(?=[\d~≈])/g, 'over ').replace(/<\s?(?=[\d~≈])/g, 'under ').replace(/->/g, '→').replace(/[<>]/g, '')
  .slice(0, 4900);

const channels = await call('/integrations');
const target = channels.find((c) => c.identifier === 'youtube' && !c.disabled && /mysteryofthesky|mysteriesinsky/i.test(`${c.name}${c.profile}`));
if (!target) throw new Error('No connected Mysteries of the Sky YouTube channel in Postiz');

console.log('Uploading ' + basename(video));
const media = await upload(video, 'video/mp4');
const thumb = thumbnail ? await upload(thumbnail, thumbnail.endsWith('.png') ? 'image/png' : 'image/jpeg') : undefined;
const created = new Date().toISOString();
const at = process.env.POST_AT ? new Date(process.env.POST_AT).toISOString() : undefined;
const result = await call('/posts', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    type: at ? 'schedule' : 'now',
    date: at ?? created,
    shortLink: false,
    tags: [],
    posts: [
      {
        integration: { id: target.id },
        value: [{ content: description, image: [media] }],
        settings: {
          __type: 'youtube',
          title: title.slice(0, 100),
          type: 'public',
          selfDeclaredMadeForKids: 'no',
          made_with_ai: true,
          ...(thumb ? { thumbnail: thumb } : {}),
          ...(tags.length ? { tags: tags.map((t) => ({ value: t, label: t })) } : {}),
        },
      },
    ],
  }),
});
const postId = Array.isArray(result) ? result.find((x) => x.integration === target.id)?.postId : undefined;
if (!postId) throw new Error('Postiz did not confirm a post ID: ' + JSON.stringify(result).slice(0, 300));
const state = { title, postId, channel: target.profile, created, video: basename(video), ...(at ? { scheduledFor: at, state: 'scheduled' } : {}) };
await writeFile(receipt, JSON.stringify(state, null, 2));
if (at) {
  console.log(JSON.stringify(state));
  process.exit(0);
}

// Follow the post until YouTube reports it published (or an error).
for (let i = 0; i < 80; i++) {
  await new Promise((r) => setTimeout(r, 15000));
  const start = new Date(Date.parse(created) - 86400000).toISOString(),
    end = new Date(Date.now() + 86400000).toISOString();
  const list = await call(`/posts?${new URLSearchParams({ startDate: start, endDate: end })}`).catch(() => ({}));
  const post = list.posts?.find((p) => p.id === postId);
  // YouTube accepts the video but refuses custom thumbnails until the channel is phone-verified;
  // the post is live, so record it as published and keep the warning.
  if (post?.releaseURL && /thumbnail/i.test(post.error ?? '')) {
    Object.assign(state, { state: 'published', url: post.releaseURL, thumbnailError: post.error });
    break;
  }
  // Postiz can report the thumbnail refusal a poll before the release URL arrives.
  if (/thumbnail/i.test(post?.error ?? '') && !post?.releaseURL) continue;
  if (post?.state === 'ERROR' || post?.error) {
    Object.assign(state, { state: 'error', error: post.error ?? 'error' });
    break;
  }
  if (post?.releaseURL) {
    Object.assign(state, { state: 'published', url: post.releaseURL });
    break;
  }
}
await writeFile(receipt, JSON.stringify(state, null, 2));
console.log(JSON.stringify(state));
if (state.state === 'error') process.exitCode = 1;
