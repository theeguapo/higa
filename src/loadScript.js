import fs from 'fs';
import path from 'path';

const QUEUE_PATH = path.resolve('config/queue.json');

/**
 * Pops the next script off config/queue.json.
 * Returns null if the queue is empty (index.js handles that gracefully -
 * it logs and exits without erroring, so an empty queue doesn't spam you
 * with failed-run emails from GitHub Actions).
 */
export function loadNextScript() {
  const raw = fs.readFileSync(QUEUE_PATH, 'utf-8');
  const data = JSON.parse(raw);
  const queue = data.queue || [];

  if (queue.length === 0) {
    return null;
  }

  const [next, ...rest] = queue;
  fs.writeFileSync(QUEUE_PATH, JSON.stringify({ queue: rest }, null, 2));
  return next;
}
