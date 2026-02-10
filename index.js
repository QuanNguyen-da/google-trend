const GoogleTrendsApi = require('@shaivpidadi/trends-js').default;
const { google } = require('googleapis');

const SPREADSHEET_ID = '141HqMR2eev-_xqOayNm5jiy1oPzNoh8cWcwYNVIEiMc';

async function getTrendingKeywords() {
  try {
    // Get trending keywords from Google Trends
    const result = await GoogleTrendsApi.realTimeTrends({
      geo: 'US',
      trendingHours: 2
    });

    const top20 = result.data.allTrendingStories.slice(0, 20);
    const keywords = top20.map(story => story.title);

    console.log(`✓ Fetched ${keywords.length} trending keywords`);

    // Authenticate with Google Sheets
    const auth = new google.auth.GoogleAuth({
      keyFile: 'credentials.json',
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const sheets = google.sheets({ version: 'v4', auth });

    // Write keywords to Google Sheet (column A, starting from row 2)
    const values = keywords.map(keyword => [keyword]);

    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: 'A2:A21', // Assuming header in row 1, data starts from row 2
      valueInputOption: 'RAW',
      resource: { values },
    });

    console.log(`✓ Updated ${keywords.length} keywords to Google Sheet`);

  } catch (error) {
    console.error('Error:', error.message);
  }
}

getTrendingKeywords();
