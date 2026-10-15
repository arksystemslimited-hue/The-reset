import fs from 'fs';

const TMP_VIEWS_FILE = '/tmp/thereset_views.json';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  let views = 0;
  try {
    if (fs.existsSync(TMP_VIEWS_FILE)) {
      const data = JSON.parse(fs.readFileSync(TMP_VIEWS_FILE, 'utf-8'));
      views = data.views || 0;
    }
    views += 1;
    fs.writeFileSync(TMP_VIEWS_FILE, JSON.stringify({ views }, null, 2));
  } catch (err) {
    views += 1;
  }

  res.status(200).json({ success: true, views });
}
