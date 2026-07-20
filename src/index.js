import 'dotenv/config';
import { loadNextScript } from './loadScript.js';
import { generateBeatVideo, generateNarrationAudio } from './generateVideo.js';
import { assembleFinalVideo } from './assemble.js';
import { uploadShort } from './uploadYouTube.js';

async function run() {
  console.log('1/5 Loading next script from queue...');
  const script = loadNextScript();

  if (!script) {
    console.log('Queue is empty - nothing to publish this run. Add more scripts to config/queue.json (see WRITING_SCRIPTS.md).');
    return; // exit cleanly, not an error - avoids spamming failure emails
  }
  console.log(`   -> "${script.title}"`);

  console.log('2/5 Generating video beats...');
  const clipPaths = [];
  for (let i = 0; i < script.beats.length; i++) {
    console.log(`   -> beat ${i + 1}/${script.beats.length}`);
    clipPaths.push(await generateBeatVideo(script.beats[i], i));
  }

  console.log('3/5 Generating narration audio...');
  const fullNarration = script.beats.map((b) => b.narration).join(' ');
  const narrationPath = await generateNarrationAudio(fullNarration);

  console.log('4/5 Assembling final video...');
  const finalPath = assembleFinalVideo(clipPaths, narrationPath);

  console.log('5/5 Uploading to YouTube...');
  const result = await uploadShort({
    filePath: finalPath,
    title: script.youtube_title,
    description: script.youtube_description,
    tags: script.tags,
  });

  console.log(`Done: https://youtu.be/${result.id} (privacy: ${result.status.privacyStatus})`);
}

run().catch((err) => {
  console.error('Pipeline failed:', err);
  process.exit(1);
});
