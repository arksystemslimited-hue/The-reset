/**
 * Permanently deletes the data MyReset stored in Firestore (SWS decision, 1 Dec 2026).
 * Run it only AFTER the PR that removes MyReset is live, so nobody is still writing to it.
 *
 * Deletes:
 *   users/{uid}/goals, users/{uid}/actions, users/{uid}/reviews, users/{uid}/wellbeing
 *   teams (with charter, circles, priorities), gatherings, commons_resources
 * Keeps:
 *   users/{uid} profile documents, because registrations and membership approval still read them.
 *
 * Usage (from the repo root, with a Firebase service account key for project gen-lang-client-0273769010):
 *   npm i --no-save firebase-admin
 *   GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json node scripts/delete-myreset-data.mjs            # dry run: counts only
 *   GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json node scripts/delete-myreset-data.mjs --confirm  # deletes
 */
import { readFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const config = JSON.parse(readFileSync(new URL('../firebase-applet-config.json', import.meta.url), 'utf8'));
const app = initializeApp({ credential: applicationDefault(), projectId: config.projectId });
const db = getFirestore(app, config.firestoreDatabaseId || '(default)');
const confirm = process.argv.includes('--confirm');

const USER_SUBCOLLECTIONS = ['goals', 'actions', 'reviews', 'wellbeing'];
const TOP_LEVEL = ['teams', 'gatherings', 'commons_resources'];

async function countTree(ref) {
  const docs = await ref.listDocuments();
  let n = 0;
  for (const d of docs) {
    n += 1;
    for (const sub of await d.listCollections()) n += await countTree(sub);
  }
  return n;
}

let total = 0;
const users = await db.collection('users').listDocuments();
for (const user of users) {
  for (const name of USER_SUBCOLLECTIONS) {
    const col = user.collection(name);
    const n = await countTree(col);
    if (!n) continue;
    total += n;
    console.log(`${confirm ? 'Deleting' : 'Would delete'} ${n} docs in users/${user.id}/${name}`);
    if (confirm) await db.recursiveDelete(col);
  }
}
for (const name of TOP_LEVEL) {
  const col = db.collection(name);
  const n = await countTree(col);
  total += n;
  console.log(`${confirm ? 'Deleting' : 'Would delete'} ${n} docs in ${name}`);
  if (confirm && n) await db.recursiveDelete(col);
}
console.log(confirm ? `Done. Deleted ${total} documents.` : `Dry run. ${total} documents would be deleted. Re-run with --confirm to delete.`);
