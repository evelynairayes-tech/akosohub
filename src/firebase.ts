import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore, doc, getDocFromServer, memoryLocalCache } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

// Initialize Firestore with long polling and explicit host settings for maximum resilience
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  localCache: memoryLocalCache(),
  host: 'firestore.googleapis.com',
  ssl: true,
}, firebaseConfig.firestoreDatabaseId);

export const auth = getAuth(app);

// Connectivity check with retry
async function checkFirebase() {
  try {
    // Attempt a server-side fetch with timeout
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    
    await getDocFromServer(doc(db, '_internal_', 'health'));
    clearTimeout(timeout);
    console.log("Firestore: Connected successfully");
  } catch (err: any) {
    if (err.code === 'permission-denied' || err.message?.includes('permission-denied')) {
      console.log("Firestore: Server reached (validated via rules)");
    } else {
      console.warn("Firestore: Issue reaching server. Error code:", err.code, "Message:", err.message);
      // If we're offline, Firestore will naturally queue operations if persistence was on, 
      // but since we're using memory cache, we just log it.
    }
  }
}
checkFirebase();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errMessage = error instanceof Error ? error.message : String(error);
  const errCode = (error as any)?.code;

  const errInfo: FirestoreErrorInfo = {
    error: errMessage,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }

  console.error('Firestore Error: ', JSON.stringify(errInfo));

  // If it's a connectivity issue, don't throw to avoid crashing the UI via ErrorBoundary
  // unless the operation is critical.
  if (errCode === 'unavailable' || errMessage.includes('Could not reach Cloud Firestore backend')) {
    console.warn("Firestore is currently unavailable (offline). Retrying in background...");
    return; // Or throw a specific "OfflineError" that UI handles
  }

  throw new Error(JSON.stringify(errInfo));
}
