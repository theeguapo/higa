# Sci-Fi "What If" Shorts Pipeline

Semi-automated: **you** write scripts by chatting with Claude normally (no
API cost), drop them into a queue file in this repo, and the pipeline
automatically turns the next queued script into video + voice, stitches it,
and uploads it to YouTube — twice a day, on a schedule, with no server to
babysit.

## Before you touch code: one honest flag

`src/generateVideo.js` uses `/v1/image2video/dop`, the one image-to-video
endpoint documented in Higgsfield's public SDK README at the time this was
built. The newer Seedance-2.0-with-native-voice workflow you may have seen
isn't shown in that README — it may be newer than the published docs.
**Before your first real run**, check https://docs.higgsfield.ai for the
current endpoint + input shape for text/image-to-video with voice, and
update `HF_VIDEO_ENDPOINT` / `HF_AUDIO_ENDPOINT` accordingly. Everything
else here — the queue system, YouTube upload, scheduling, character
consistency via a locked reference image — is built on confirmed,
documented ground.

---

## One-time setup (do these once, in order)

### 1. Get a Higgsfield API key
Go to https://cloud.higgsfield.ai/api-keys and generate a key. You'll get a
`KEY_ID:KEY_SECRET` pair — that's your `HF_CREDENTIALS`. Note: API access
may require a specific paid tier — check Higgsfield's current pricing page
to confirm which plan unlocks it before committing.

### 2. Create your character reference image
For visual consistency across every video, this pipeline anchors every
generation to one locked reference image. Generate or pick one strong
reference image for your channel's visual identity (an object, a symbol, an
environment style — remember: faceless content, no human face), upload it
via Higgsfield, and copy its public CDN URL into
`CHARACTER_REFERENCE_IMAGE_URL`.

### 3. Set up YouTube API access
1. Go to https://console.cloud.google.com and create a new project.
2. **APIs & Services → Library** → enable "YouTube Data API v3".
3. **APIs & Services → OAuth consent screen** → choose External, fill in
   the required fields, add your own Google account as a Test User
   (testing mode is fine for a personal channel).
4. **APIs & Services → Credentials → Create Credentials → OAuth client ID**
   → Application type: **Desktop app**. Copy the Client ID and Client Secret.
5. On your own computer (not in CI), with this repo cloned and
   `npm install` run, put the client ID/secret into a local `.env` file
   (copy `.env.example`), then run:
   ```
   npm run get-refresh-token
   ```
   Open the printed URL, sign in with the Google account that owns your
   YouTube channel, approve access, paste the code back into the terminal.
   It prints a `refresh_token` — save it for step 4.

### 4. Push this repo to GitHub and add secrets
In your GitHub repo, go to **Settings → Secrets and variables → Actions**
and add:

**Secrets** (sensitive):
- `HF_CREDENTIALS`
- `YOUTUBE_CLIENT_ID`
- `YOUTUBE_CLIENT_SECRET`
- `YOUTUBE_REFRESH_TOKEN`

**Variables** (not sensitive, easy to tweak without touching code):
- `HF_VIDEO_ENDPOINT` → confirm against docs (see flag above)
- `HF_AUDIO_ENDPOINT` → confirm against docs
- `HF_VOICE_ID` → whichever Higgsfield voice you want for narration
- `CHARACTER_REFERENCE_IMAGE_URL` → from step 2
- `PRIVACY_STATUS` → `private` to start (recommended), flip to `public`
  once you trust the output

### 5. Fill the queue
See `WRITING_SCRIPTS.md` — copy the provided prompt into a normal Claude
chat, get scripts back as JSON, paste them into `config/queue.json` through
GitHub's web editor. Keep 6-10 scripts queued for about a week of buffer
(twice-daily runs).

### 6. Test it once manually
In the GitHub repo's **Actions** tab, select "Publish Sci-Fi Shorts" →
"Run workflow" to trigger it by hand. Watch the logs. Your first video
uploads as **private** — check it in YouTube Studio before flipping to
public.

---

## Ongoing operation

Once set up, `.github/workflows/publish-shorts.yml` runs twice a day
automatically (default: ~10am and ~6pm US Eastern — edit the cron lines to
taste; GitHub Actions cron is UTC). Each run:

1. Pulls the next script off `config/queue.json` (skips cleanly, no error,
   if the queue is empty).
2. Generates one video clip per story beat, anchored to your reference image.
3. Generates one narration track for the full script.
4. Stitches everything with ffmpeg into a single vertical MP4.
5. Uploads it to your channel, removes the used script from the queue.

Your only ongoing task: keep the queue topped up by writing scripts with
Claude and pasting them in (see `WRITING_SCRIPTS.md`).

## Local testing

```
cp .env.example .env   # fill in real values
npm install
npm start
```

Runs the exact pipeline CI runs, on your own machine, so you can debug
without waiting for a scheduled run or burning Actions minutes.
