# How to write scripts for the queue

You don't need an API key for this part. Just open a normal chat with Claude
(claude.ai or the app) and paste the prompt below, swapping in how many
scripts you want. Claude will hand back JSON - paste that straight into
`config/queue.json` (instructions below).

---

## Prompt to paste into Claude

```
Write [N] sci-fi "what if" YouTube Shorts scripts (15-30 seconds each) for a
faceless channel. Hard rules:
- The first line of narration must hook in under 2 seconds - a striking
  claim, question, or image.
- No human face is ever shown on screen - describe environments, objects,
  screens, light, and motion instead.
- Split each story into 3-5 "beats." Each beat = one ~5-8 second video clip
  with its own narration line and visual description.
- Visual descriptions must work as an AI video generation prompt: describe
  scene, camera movement, lighting, mood - no dialogue, no on-screen text.
- Total narration per script should read aloud in 15-30 seconds (roughly
  45-90 words).
- Give me each script as one JSON object in a JSON array, no markdown
  fences, no commentary before or after - just the array. Each object:

{
  "title": "short internal title for this premise",
  "youtube_title": "catchy YouTube Shorts title, under 90 chars, include a hook",
  "youtube_description": "2-3 sentences + relevant hashtags including #Shorts",
  "tags": ["tag1", "tag2"],
  "beats": [
    {"narration": "...", "visual_prompt": "...", "duration_seconds": 6}
  ]
}
```

---

## Adding scripts to the queue

1. In your GitHub repo, open `config/queue.json`
2. Click the pencil (edit) icon top-right of the file view
3. Inside the `"queue": [ ... ]` array, paste the script objects Claude gave
   you, separated by commas, like:

```json
{
  "queue": [
    { "title": "...", "youtube_title": "...", "beats": [...] },
    { "title": "...", "youtube_title": "...", "beats": [...] }
  ]
}
```

4. Scroll down, click **Commit changes**

That's it. The next scheduled run pulls the first entry off this list,
generates its video, uploads it, and removes it from the queue
automatically. When the queue runs low (check it every few days, or set a
calendar reminder), just repeat this process to top it back up.

**Rule of thumb:** since it runs twice a day, keeping 6-10 scripts in the
queue gives you roughly a week of buffer.
