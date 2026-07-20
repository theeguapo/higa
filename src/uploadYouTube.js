import { google } from 'googleapis';
import fs from 'fs';

function getYoutubeClient() {
  const oauth2Client = new google.auth.OAuth2(
    process.env.YOUTUBE_CLIENT_ID,
    process.env.YOUTUBE_CLIENT_SECRET
  );
  oauth2Client.setCredentials({ refresh_token: process.env.YOUTUBE_REFRESH_TOKEN });
  return google.youtube({ version: 'v3', auth: oauth2Client });
}

/**
 * Uploads a finished MP4 as a YouTube Short.
 * Defaults to privacyStatus 'private' on purpose - spot-check the first
 * handful of uploads manually, then change PRIVACY_STATUS in your .env /
 * GitHub secret to 'public' once you trust the pipeline's output quality.
 */
export async function uploadShort({ filePath, title, description, tags }) {
  const youtube = getYoutubeClient();

  const res = await youtube.videos.insert({
    part: ['snippet', 'status'],
    requestBody: {
      snippet: {
        title,
        description: `${description}\n\n#Shorts`,
        tags,
        categoryId: '24', // Entertainment
      },
      status: {
        privacyStatus: process.env.PRIVACY_STATUS || 'private',
        selfDeclaredMadeForKids: false,
      },
    },
    media: {
      body: fs.createReadStream(filePath),
    },
  });

  return res.data; // includes res.data.id -> https://youtu.be/<id>
}
