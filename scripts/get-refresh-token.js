// Run this ONCE, locally, on your own computer (not in CI):
//   node scripts/get-refresh-token.js
// It opens an auth URL in your terminal - open it in a browser, sign in with
// the Google account that owns the YouTube channel, approve access, then
// paste the resulting code back into the terminal. Prints a refresh_token -
// save that as the YOUTUBE_REFRESH_TOKEN secret in GitHub. You never need to
// run this again unless you revoke access.

import 'dotenv/config';
import { google } from 'googleapis';
import readline from 'readline';

const oauth2Client = new google.auth.OAuth2(
  process.env.YOUTUBE_CLIENT_ID,
  process.env.YOUTUBE_CLIENT_SECRET,
  'urn:ietf:wg:oauth:2.0:oob' // out-of-band, for CLI apps - no redirect server needed
);

const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  prompt: 'consent', // forces a refresh_token to be issued even on repeat runs
  scope: ['https://www.googleapis.com/auth/youtube.upload'],
});

console.log('\n1. Open this URL in a browser, signed into the YouTube channel\'s Google account:\n');
console.log(authUrl);
console.log('\n2. Approve access, copy the code shown, and paste it below.\n');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.question('Paste code here: ', async (code) => {
  rl.close();
  const { tokens } = await oauth2Client.getToken(code.trim());
  console.log('\nSave this as the YOUTUBE_REFRESH_TOKEN secret in your GitHub repo:\n');
  console.log(tokens.refresh_token);
});
