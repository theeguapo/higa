import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const OUT_DIR = path.resolve('output');

/**
 * Concatenates beat clips in order, then overlays the single narration track
 * on top (video's own audio, if any, is dropped in favor of narration).
 * Requires ffmpeg on PATH - the GitHub Actions workflow installs it.
 */
export function assembleFinalVideo(clipPaths, narrationPath) {
  const listFile = path.join(OUT_DIR, 'concat-list.txt');
  fs.writeFileSync(
    listFile,
    clipPaths.map((p) => `file '${path.resolve(p)}'`).join('\n')
  );

  const concatenated = path.join(OUT_DIR, 'concatenated.mp4');
  execFileSync('ffmpeg', [
    '-y',
    '-f', 'concat',
    '-safe', '0',
    '-i', listFile,
    '-c', 'copy',
    concatenated,
  ]);

  const final = path.join(OUT_DIR, 'final.mp4');
  execFileSync('ffmpeg', [
    '-y',
    '-i', concatenated,
    '-i', narrationPath,
    '-map', '0:v:0',
    '-map', '1:a:0',
    '-c:v', 'copy',
    '-c:a', 'aac',
    '-shortest',
    final,
  ]);

  return final;
}
