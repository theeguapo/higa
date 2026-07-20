import { higgsfield, config as hfConfig } from '@higgsfield/client/v2';
import fs from 'fs';
import path from 'path';
import fetch from 'node-fetch';

hfConfig({ credentials: process.env.HF_CREDENTIALS });

const OUT_DIR = path.resolve('output');
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

async function downloadTo(url, filePath) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to download ${url}: ${res.status}`);
  const buf = await res.arrayBuffer();
  fs.writeFileSync(filePath, Buffer.from(buf));
  return filePath;
}

/**
 * Generates one video clip for a single script beat.
 *
 * NOTE: HF_VIDEO_ENDPOINT defaults to '/v1/image2video/dop', which is the one
 * image-to-video shape confirmed in Higgsfield's public SDK README. If you've
 * confirmed a Seedance 2.0 endpoint (with native voice) against
 * https://docs.higgsfield.ai, swap the endpoint + input shape below to match
 * their current docs - the response is still normalized into jobSet.jobs[0].results.raw.url
 * by the SDK, so the rest of this file shouldn't need to change.
 */
export async function generateBeatVideo(beat, index) {
  const jobSet = await higgsfield.subscribe(process.env.HF_VIDEO_ENDPOINT, {
    input: {
      model: 'dop-turbo',
      prompt: beat.visual_prompt,
      input_images: [
        { type: 'image_url', image_url: process.env.CHARACTER_REFERENCE_IMAGE_URL },
      ],
    },
    withPolling: true,
  });

  if (!jobSet.isCompleted) {
    throw new Error(`Beat ${index} video generation did not complete: ${jobSet.jobs?.[0]?.status}`);
  }

  const url = jobSet.jobs[0].results.raw.url;
  const filePath = path.join(OUT_DIR, `beat-${index}.mp4`);
  await downloadTo(url, filePath);
  return filePath;
}

/**
 * Generates one continuous narration track for the full script.
 *
 * NOTE: same caveat as above - verify Higgsfield's current TTS endpoint
 * (e.g. a seed-audio / text-to-speech path) against the docs site and swap
 * the endpoint string + voice_id param name here if it differs.
 */
export async function generateNarrationAudio(fullNarrationText) {
  const jobSet = await higgsfield.subscribe(process.env.HF_AUDIO_ENDPOINT || '/v1/text2speech/seed', {
    input: {
      text: fullNarrationText,
      voice_id: process.env.HF_VOICE_ID,
    },
    withPolling: true,
  });

  if (!jobSet.isCompleted) {
    throw new Error(`Narration audio generation did not complete: ${jobSet.jobs?.[0]?.status}`);
  }

  const url = jobSet.jobs[0].results.raw.url;
  const filePath = path.join(OUT_DIR, 'narration.wav');
  await downloadTo(url, filePath);
  return filePath;
}
