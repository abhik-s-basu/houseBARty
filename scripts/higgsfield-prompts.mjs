// Writes HIGGSFIELD_PROMPTS.md and higgsfield-prompts.json: one video prompt per recipe step.
// Run: npm run prompts
import { writeFileSync } from 'node:fs'
import { DRINKS } from '../src/data/drinks.js'
import { stepPrompt } from '../src/lib/higgsfield.js'

const settings = { model: 'Seedance 2.5 (Higgsfield default video model)', aspect_ratio: '9:16', duration: 5, resolution: '720p', generate_audio: false }
const json = DRINKS.map((d) => ({
  drink: d.id,
  name: d.name,
  steps: d.steps.map((s, i) => ({ step: i + 1, file: `public/videos/${d.id}/${i + 1}.mp4`, prompt: stepPrompt(d, i) })),
}))
writeFileSync('higgsfield-prompts.json', JSON.stringify({ settings, drinks: json }, null, 2))

const md = [
  '# Higgsfield prompt pack',
  '',
  `${json.reduce((n, d) => n + d.steps.length, 0)} clips, one per recipe step. Suggested settings: ${settings.model}, ${settings.aspect_ratio}, ${settings.duration}s, ${settings.resolution}, audio off.`,
  '',
  'Save each clip at the path shown, then list it in `src/data/videos.js`. A step with no clip keeps the drawn animation.',
  '',
  ...json.flatMap((d) => [
    `## ${d.name}`,
    '',
    ...d.steps.flatMap((s) => [`**Step ${s.step}** → \`${s.file}\``, '', '```', s.prompt, '```', '']),
  ]),
].join('\n')
writeFileSync('HIGGSFIELD_PROMPTS.md', md)
console.log(`Wrote ${json.reduce((n, d) => n + d.steps.length, 0)} prompts`)
