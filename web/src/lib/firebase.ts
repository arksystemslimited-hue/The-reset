/**
 * Firebase client, shared with the existing site so MyReset accounts and data
 * carry over unchanged. Config is the public web config from the repo root.
 */
import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import config from "../../../firebase-applet-config.json";

export const firebaseApp = getApps().length ? getApp() : initializeApp(config);
export const auth = () => getAuth(firebaseApp);
export const db = () => getFirestore(firebaseApp, config.firestoreDatabaseId);
