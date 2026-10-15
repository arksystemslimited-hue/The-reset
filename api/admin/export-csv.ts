import fs from 'fs';

const TMP_REGISTRATIONS_FILE = '/tmp/thereset_registrations.json';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  let list: any[] = [];
  try {
    if (fs.existsSync(TMP_REGISTRATIONS_FILE)) {
      list = JSON.parse(fs.readFileSync(TMP_REGISTRATIONS_FILE, 'utf-8'));
    }
  } catch {}

  let csv = 'ID,Name,Email,WhatsApp/Phone,Registered At,Email Dispatched\r\n';
  list.forEach((item: any) => {
    csv += `"${item.id}","${(item.name || '').replace(/"/g, '""')}","${(item.email || '').replace(/"/g, '""')}","${(item.phone || '').replace(/"/g, '""')}","${item.createdAt || ''}","${item.emailDispatched ? 'Yes' : 'No'}"\r\n`;
  });

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="the_reset_registrations.csv"');
  res.status(200).send(csv);
}
