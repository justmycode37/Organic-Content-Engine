// Save one ElevenLabs MCP take as a cached narration passage.
// Usage: SF_VOICE=mcp produce ... writes <dir>/mcp-requests.json and stops. For each request,
// generate it with the MCP (tts node: model, voice_id, voice_settings from the request; one take),
// then: node mcp-take.mjs <dir>/mcp-requests.json <index> <audio-url-or-file> "<start-end per word>"
// and rerun produce with SF_VOICE=mcp.
import {readFileSync,existsSync} from 'node:fs';
import {save,read} from './editor.mjs';
import {alignFromTimes} from './narration.mjs';

const [requests,index,source,times]=process.argv.slice(2);
if(!times)throw Error('usage: mcp-take.mjs <mcp-requests.json> <index> <audio-url-or-file> "<start-end ...>"');
const request=read(requests)[Number(index)];
if(!request)throw Error('No request '+index);
const alignment=alignFromTimes(request.text,times);
const audio=existsSync(source)?readFileSync(source):Buffer.from(await (await fetch(source,{signal:AbortSignal.timeout(120000)})).arrayBuffer());
if(audio.length<1000)throw Error('Audio download looks empty');
save(request.file,{audio_base64:audio.toString('base64'),alignment,voice:request.voice,model:request.model,voice_settings:request.voice_settings,via:'elevenlabs-mcp'});
console.log('saved',request.file);
