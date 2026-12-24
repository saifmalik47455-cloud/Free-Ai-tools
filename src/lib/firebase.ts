import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase once using the provisioned applet config
export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
export const FIREBASE_DATABASE_ID = firebaseConfig.firestoreDatabaseId;

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Validated Google Workspace OAuth scopes (matches set_up_oauth configuration)
export const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/chat.spaces',
  'https://www.googleapis.com/auth/chat.spaces.create',
  'https://www.googleapis.com/auth/chat.spaces.readonly',
  'https://www.googleapis.com/auth/chat.messages',
  'https://www.googleapis.com/auth/chat.messages.create',
  'https://www.googleapis.com/auth/chat.messages.readonly',
  'https://www.googleapis.com/auth/chat.messages.reactions.create',
  'https://www.googleapis.com/auth/chat.messages.reactions.readonly',
  'https://www.googleapis.com/auth/chat.memberships.readonly',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/forms.body',
  'https://www.googleapis.com/auth/forms.body.readonly',
  'https://www.googleapis.com/auth/forms.responses.readonly',
  'https://www.googleapis.com/auth/calendar',
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/calendar.events.readonly',
  'https://www.googleapis.com/auth/calendar.readonly',
];

const googleProvider = new GoogleAuthProvider();
for (const scope of WORKSPACE_SCOPES) {
  googleProvider.addScope(scope);
}
googleProvider.setCustomParameters({ prompt: 'select_account' });

// In-memory only OAuth access token cache (never stored in localStorage/sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export function initAuth(
  onAuthSuccess?: (user: User, token: string | null) => void,
  onAuthSignedOut?: () => void
) {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        // User has a Firebase session (Firestore works), token must be refreshed via sign-in for Workspace APIs
        onAuthSuccess?.(user, null);
      }
    } else {
      cachedAccessToken = null;
      onAuthSignedOut?.();
    }
  });
}

export async function googleSignIn(): Promise<{ user: User; accessToken: string }> {
  isSigningIn = true;
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Could not obtain a Google Workspace access token. Please try signing in again.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export function getAccessToken(): string | null {
  return cachedAccessToken;
}

export function clearAccessToken(): void {
  cachedAccessToken = null;
}

export async function logout(): Promise<void> {
  await auth.signOut();
  cachedAccessToken = null;
}

// Required Firestore startup connectivity check
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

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
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function makeSafeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

// ---------- Saved Tools Cloud Sync ----------

export interface CloudSavedTool {
  userId: string;
  toolSlug: string;
  toolName: string;
  createdAt?: Timestamp | null;
}

export async function loadSavedToolsFromCloud(uid: string): Promise<string[]> {
  const path = `users/${uid}/savedTools`;
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => String(d.data().toolSlug || d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveToolToCloud(uid: string, toolSlug: string, toolName: string) {
  const safeSlug = toolSlug.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 80);
  const path = `users/${uid}/savedTools/${safeSlug}`;
  try {
    await setDoc(doc(db, path), {
      userId: uid,
      toolSlug: safeSlug,
      toolName: toolName.trim().slice(0, 120),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeSavedToolFromCloud(uid: string, toolSlug: string) {
  const safeSlug = toolSlug.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 80);
  const path = `users/${uid}/savedTools/${safeSlug}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------- Private Cloud Notes ----------

export interface CloudNote {
  id: string;
  userId: string;
  title: string;
  body: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export async function loadUserNotes(uid: string): Promise<CloudNote[]> {
  const path = `users/${uid}/notes`;
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId || uid),
        title: String(data.title || 'Untitled Note'),
        body: String(data.body || ''),
        createdAtMs: data.createdAt?.toMillis?.() ?? Date.now(),
        updatedAtMs: data.updatedAt?.toMillis?.() ?? Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createUserNote(uid: string, title: string, body: string): Promise<CloudNote> {
  const id = makeSafeId('note');
  const cleanTitle = title.trim().slice(0, 160) || 'Untitled Note';
  const cleanBody = body.slice(0, 5000);
  const path = `users/${uid}/notes/${id}`;
  try {
    await setDoc(doc(db, path), {
      userId: uid,
      title: cleanTitle,
      body: cleanBody,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const now = Date.now();
    return {
      id,
      userId: uid,
      title: cleanTitle,
      body: cleanBody,
      createdAtMs: now,
      updatedAtMs: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUserNote(uid: string, noteId: string, title: string, body: string) {
  const cleanTitle = title.trim().slice(0, 160) || 'Untitled Note';
  const cleanBody = body.slice(0, 5000);
  const path = `users/${uid}/notes/${noteId}`;
  try {
    await updateDoc(doc(db, path), {
      title: cleanTitle,
      body: cleanBody,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteUserNote(uid: string, noteId: string) {
  const path = `users/${uid}/notes/${noteId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------- Saved Google Maps Pins ----------

export interface CloudMapPin {
  id: string;
  userId: string;
  label: string;
  placeId?: string;
  lat: number;
  lng: number;
}

export async function loadUserMapPins(uid: string): Promise<CloudMapPin[]> {
  const path = `users/${uid}/mapPins`;
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId || uid),
        label: String(data.label || 'Saved Location'),
        placeId: typeof data.placeId === 'string' ? data.placeId : undefined,
        lat: Number(data.lat || 0),
        lng: Number(data.lng || 0),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createUserMapPin(
  uid: string,
  input: { label: string; placeId?: string; lat: number; lng: number }
): Promise<CloudMapPin> {
  const id = makeSafeId('pin');
  const cleanLabel = input.label.trim().slice(0, 140) || 'Saved Pin';
  const cleanLat = Math.max(-90, Math.min(90, Number(input.lat)));
  const cleanLng = Math.max(-180, Math.min(180, Number(input.lng)));
  const path = `users/${uid}/mapPins/${id}`;
  const payload: Record<string, unknown> = {
    userId: uid,
    label: cleanLabel,
    lat: cleanLat,
    lng: cleanLng,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (input.placeId && input.placeId.trim()) {
    payload.placeId = input.placeId.trim().slice(0, 200);
  }
  try {
    await setDoc(doc(db, path), payload);
    return {
      id,
      userId: uid,
      label: cleanLabel,
      placeId: input.placeId ? input.placeId.trim().slice(0, 200) : undefined,
      lat: cleanLat,
      lng: cleanLng,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteUserMapPin(uid: string, pinId: string) {
  const path = `users/${uid}/mapPins/${pinId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
