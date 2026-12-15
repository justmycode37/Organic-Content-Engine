import test from 'node:test';
import assert from 'node:assert/strict';
import {charTimes} from './silicon-footnote/narration.mjs';

test('forced-alignment characters are used when they spell the passage', () => {
 const a = charTimes('Hi you', {characters: [...'Hi you'].map((text, i) => ({text, start: i / 10, end: (i + 1) / 10}))});
 assert.equal(a.characters.join(''), 'Hi you');
 assert.deepEqual(a.character_start_times_seconds, [0, .1, .2, .3, .4, .5]);
});

test('word timings fill every character, including spaces and punctuation', () => {
 const a = charTimes('Stop, now.', {words: [{text: 'Stop,', start: 0, end: 1}, {text: 'now.', start: 1.5, end: 2.3}]});
 assert.equal(a.characters.join(''), 'Stop, now.');
 assert.equal(a.character_start_times_seconds.length, 10);
 assert.ok(a.character_start_times_seconds.every((t, i, all) => i === 0 || t >= all[i - 1]));
 assert.equal(a.character_start_times_seconds[6], 1.5);
});

test('MCP word timings map onto the passage words', async () => {
 const {alignFromTimes} = await import('./silicon-footnote/narration.mjs');
 const a = alignFromTimes('For $10.69, one domain.', '0-.151 .197-1.927 1.973-2.2 2.3-2.9');
 assert.equal(a.characters.join(''), 'For $10.69, one domain.');
 assert.equal(a.character_start_times_seconds[4], .197);
 assert.throws(() => alignFromTimes('two words', '0-1'), /Expected 2/);
});
