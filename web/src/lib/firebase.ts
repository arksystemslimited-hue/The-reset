/**
 * Firebase client, shared with the existing site so member accounts and data
 * carry over unchanged. Config is the public web config (a copy of the
 * repo-root file, so this app builds on its own).
 */
import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import config from "./firebase-config.json";

export const firebaseApp = getApps().length ? getApp() : initializeApp(config);
export const auth = () => getAuth(firebaseApp);
export const db = () => getFirestore(firebaseApp, config.firestoreDatabaseId);
