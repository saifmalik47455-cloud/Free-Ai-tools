// Client-side Google Workspace REST helpers (Calendar, Forms/Drive, Chat)
// All calls use the in-memory OAuth Bearer access token from Firebase Auth Google Sign-In.

export class WorkspaceApiError extends Error {
  status: number;
  isAuthExpired: boolean;
  isChatAppMissing: boolean;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'WorkspaceApiError';
    this.status = status;
    this.isAuthExpired = status === 401;
    this.isChatAppMissing =
      status === 404 && message.toLowerCase().includes('google chat app not found');
  }
}

async function workspaceFetch<T>(
  url: string,
  accessToken: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(options?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options?.headers ?? {}),
    },
  });

  if (!res.ok) {
    let errText = `Request failed (${res.status})`;
    try {
      const json = (await res.json()) as { error?: { message?: string } };
      if (json.error?.message) errText = json.error.message;
    } catch {
      // keep default error text
    }
    throw new WorkspaceApiError(errText, res.status);
  }

  if (res.status === 204) {
    return {} as T;
  }
  return (await res.json()) as T;
}

// ---------- Google Calendar API ----------

export interface CalendarEventItem {
  id: string;
  summary?: string;
  description?: string;
  location?: string;
  htmlLink?: string;
  start?: { dateTime?: string; date?: string };
  end?: { dateTime?: string; date?: string };
}

export async function listCalendarEvents(accessToken: string): Promise<CalendarEventItem[]> {
  const timeMin = new Date().toISOString();
  const data = await workspaceFetch<{ items?: CalendarEventItem[] }>(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime&maxResults=15&timeMin=${encodeURIComponent(
      timeMin
    )}`,
    accessToken
  );
  return data.items ?? [];
}

export async function createCalendarEvent(
  accessToken: string,
  input: { summary: string; description?: string; location?: string; startIso: string; endIso: string }
): Promise<CalendarEventItem> {
  return workspaceFetch<CalendarEventItem>(
    'https://www.googleapis.com/calendar/v3/calendars/primary/events',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        summary: input.summary.trim(),
        description: input.description?.trim() || undefined,
        location: input.location?.trim() || undefined,
        start: { dateTime: input.startIso },
        end: { dateTime: input.endIso },
      }),
    }
  );
}

export async function deleteCalendarEvent(accessToken: string, eventId: string): Promise<void> {
  const safeEventId = encodeURIComponent(eventId.trim());
  await workspaceFetch<void>(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events/${safeEventId}`,
    accessToken,
    { method: 'DELETE' }
  );
}

// ---------- Google Drive (Forms listing) & Google Forms API ----------

export interface DriveFormFile {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface GoogleFormDetail {
  formId: string;
  info?: { title?: string; description?: string; documentTitle?: string };
  responderUri?: string;
  items?: { itemId?: string; title?: string }[];
}

export interface GoogleFormResponseSummary {
  responseId?: string;
  lastSubmittedTime?: string;
  respondentEmail?: string;
}

export async function listGoogleForms(accessToken: string): Promise<DriveFormFile[]> {
  const q = encodeURIComponent("mimeType='application/vnd.google-apps.form' and trashed=false");
  const fields = encodeURIComponent('files(id,name,modifiedTime,webViewLink)');
  const data = await workspaceFetch<{ files?: DriveFormFile[] }>(
    `https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=20&fields=${fields}&orderBy=modifiedTime desc`,
    accessToken
  );
  return data.files ?? [];
}

export async function createGoogleForm(
  accessToken: string,
  title: string
): Promise<GoogleFormDetail> {
  return workspaceFetch<GoogleFormDetail>('https://forms.googleapis.com/v1/forms', accessToken, {
    method: 'POST',
    body: JSON.stringify({
      info: {
        title: title.trim(),
        documentTitle: title.trim(),
      },
    }),
  });
}

export async function getGoogleFormDetail(
  accessToken: string,
  formId: string
): Promise<{ form: GoogleFormDetail; responses: GoogleFormResponseSummary[] }> {
  const safeFormId = encodeURIComponent(formId.trim());
  const form = await workspaceFetch<GoogleFormDetail>(
    `https://forms.googleapis.com/v1/forms/${safeFormId}`,
    accessToken
  );
  let responses: GoogleFormResponseSummary[] = [];
  try {
    const resData = await workspaceFetch<{ responses?: GoogleFormResponseSummary[] }>(
      `https://forms.googleapis.com/v1/forms/${safeFormId}/responses?pageSize=25`,
      accessToken
    );
    responses = resData.responses ?? [];
  } catch {
    responses = [];
  }
  return { form, responses };
}

// ---------- Google Chat API ----------

export interface ChatSpaceItem {
  name: string;
  displayName?: string;
  spaceType?: string;
  singleUserBotDm?: boolean;
}

export interface ChatMessageItem {
  name: string;
  text?: string;
  createTime?: string;
  sender?: { displayName?: string; type?: string };
}

export async function listChatSpaces(accessToken: string): Promise<ChatSpaceItem[]> {
  const data = await workspaceFetch<{ spaces?: ChatSpaceItem[] }>(
    'https://chat.googleapis.com/v1/spaces?pageSize=25',
    accessToken
  );
  return data.spaces ?? [];
}

export async function listChatMessages(
  accessToken: string,
  spaceName: string
): Promise<ChatMessageItem[]> {
  const safeSpace = spaceName
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/');
  const data = await workspaceFetch<{ messages?: ChatMessageItem[] }>(
    `https://chat.googleapis.com/v1/${safeSpace}/messages?pageSize=25`,
    accessToken
  );
  return data.messages ?? [];
}

export async function sendChatMessage(
  accessToken: string,
  spaceName: string,
  text: string
): Promise<ChatMessageItem> {
  const safeSpace = spaceName
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/');
  return workspaceFetch<ChatMessageItem>(
    `https://chat.googleapis.com/v1/${safeSpace}/messages`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({ text: text.trim() }),
    }
  );
}
