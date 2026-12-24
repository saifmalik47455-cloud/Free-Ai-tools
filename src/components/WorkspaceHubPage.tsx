import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  Calendar,
  ChevronRight,
  ExternalLink,
  FileText,
  LogOut,
  MessageSquare,
  Plus,
  RefreshCw,
  Send,
  StickyNote,
  Trash2,
} from 'lucide-react';
import { SmartImage } from './SmartImage';
import {
  createUserNote,
  deleteUserNote,
  FIREBASE_PROJECT_ID,
  loadUserNotes,
  updateUserNote,
  type CloudNote,
} from '../lib/firebase';
import {
  createCalendarEvent,
  createGoogleForm,
  deleteCalendarEvent,
  getGoogleFormDetail,
  listCalendarEvents,
  listChatMessages,
  listChatSpaces,
  listGoogleForms,
  sendChatMessage,
  WorkspaceApiError,
  type CalendarEventItem,
  type ChatMessageItem,
  type ChatSpaceItem,
  type DriveFormFile,
  type GoogleFormDetail,
  type GoogleFormResponseSummary,
} from '../lib/workspaceApi';
import type { StaticPageRoute } from '../types/tools';
import { ConfirmDialog } from './ConfirmDialog';
import { GoogleSignInButton } from './GoogleSignInButton';

type WorkspaceTab = 'calendar' | 'forms' | 'chat' | 'notes';

interface PendingAction {
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  execute: () => Promise<void>;
}

interface WorkspaceHubPageProps {
  user: User | null;
  accessToken: string | null;
  authNotice: string | null;
  signingIn: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onNavigateStatic: (page: StaticPageRoute) => void;
}

export function WorkspaceHubPage({
  user,
  accessToken,
  authNotice,
  signingIn,
  onSignIn,
  onSignOut,
  onNavigateStatic,
}: WorkspaceHubPageProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('calendar');
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  // Calendar state
  const [events, setEvents] = useState<CalendarEventItem[]>([]);
  const [calLoading, setCalLoading] = useState(false);
  const [calError, setCalError] = useState('');
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDate, setNewEventDate] = useState('');
  const [newEventStart, setNewEventStart] = useState('10:00');
  const [newEventEnd, setNewEventEnd] = useState('11:00');
  const [newEventLocation, setNewEventLocation] = useState('');

  // Forms state
  const [forms, setForms] = useState<DriveFormFile[]>([]);
  const [formsLoading, setFormsLoading] = useState(false);
  const [formsError, setFormsError] = useState('');
  const [newFormTitle, setNewFormTitle] = useState('');
  const [selectedForm, setSelectedForm] = useState<{
    form: GoogleFormDetail;
    responses: GoogleFormResponseSummary[];
  } | null>(null);
  const [formDetailLoading, setFormDetailLoading] = useState(false);

  // Chat state
  const [spaces, setSpaces] = useState<ChatSpaceItem[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');
  const [chatAppMissing, setChatAppMissing] = useState(false);
  const [selectedSpace, setSelectedSpace] = useState<ChatSpaceItem | null>(null);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [newChatText, setNewChatText] = useState('');

  // Firestore Cloud Notes state
  const [notes, setNotes] = useState<CloudNote[]>([]);
  const [notesLoading, setNotesLoading] = useState(false);
  const [notesError, setNotesError] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  const loadCalendar = useCallback(async () => {
    if (!accessToken) return;
    setCalLoading(true);
    setCalError('');
    try {
      const items = await listCalendarEvents(accessToken);
      setEvents(items);
    } catch (err) {
      if (err instanceof WorkspaceApiError && err.isAuthExpired) {
        setCalError('Your Google session expired. Please sign in again to reconnect.');
      } else {
        setCalError(err instanceof Error ? err.message : 'Unable to load Google Calendar events.');
      }
    } finally {
      setCalLoading(false);
    }
  }, [accessToken]);

  const loadForms = useCallback(async () => {
    if (!accessToken) return;
    setFormsLoading(true);
    setFormsError('');
    try {
      const files = await listGoogleForms(accessToken);
      setForms(files);
    } catch (err) {
      if (err instanceof WorkspaceApiError && err.isAuthExpired) {
        setFormsError('Your Google session expired. Please sign in again to reconnect.');
      } else {
        setFormsError(err instanceof Error ? err.message : 'Unable to load Google Forms.');
      }
    } finally {
      setFormsLoading(false);
    }
  }, [accessToken]);

  const loadChat = useCallback(async () => {
    if (!accessToken) return;
    setChatLoading(true);
    setChatError('');
    setChatAppMissing(false);
    try {
      const list = await listChatSpaces(accessToken);
      setSpaces(list);
    } catch (err) {
      if (err instanceof WorkspaceApiError && err.isChatAppMissing) {
        setChatAppMissing(true);
        setChatError(err.message);
      } else if (err instanceof WorkspaceApiError && err.isAuthExpired) {
        setChatError('Your Google session expired. Please sign in again to reconnect.');
      } else {
        setChatError(err instanceof Error ? err.message : 'Unable to load Google Chat spaces.');
      }
    } finally {
      setChatLoading(false);
    }
  }, [accessToken]);

  const uid = user?.uid ?? '';

  const loadNotes = useCallback(async () => {
    if (!uid) return;
    setNotesLoading(true);
    setNotesError('');
    try {
      const list = await loadUserNotes(uid);
      setNotes(list);
    } catch {
      setNotesError('Could not load saved notes from cloud storage.');
    } finally {
      setNotesLoading(false);
    }
  }, [uid]);

  useEffect(() => {
    if (activeTab === 'notes' && uid) {
      void loadNotes();
    } else if (activeTab === 'calendar' && accessToken) {
      void loadCalendar();
    } else if (activeTab === 'forms' && accessToken) {
      void loadForms();
    } else if (activeTab === 'chat' && accessToken) {
      void loadChat();
    }
  }, [activeTab, uid, accessToken, loadNotes, loadCalendar, loadForms, loadChat]);

  const runConfirmedAction = async () => {
    if (!pendingAction) return;
    setActionBusy(true);
    try {
      await pendingAction.execute();
      setPendingAction(null);
    } finally {
      setActionBusy(false);
    }
  };

  const handleOpenSpace = async (space: ChatSpaceItem) => {
    if (!accessToken) return;
    setSelectedSpace(space);
    setMessagesLoading(true);
    setChatError('');
    try {
      const msgs = await listChatMessages(accessToken, space.name);
      setMessages(msgs);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Could not load messages for this space.');
    } finally {
      setMessagesLoading(false);
    }
  };

  const handleOpenForm = async (file: DriveFormFile) => {
    if (!accessToken) return;
    setFormDetailLoading(true);
    setFormsError('');
    try {
      const detail = await getGoogleFormDetail(accessToken, file.id);
      setSelectedForm(detail);
    } catch (err) {
      setFormsError(err instanceof Error ? err.message : 'Could not load form details.');
    } finally {
      setFormDetailLoading(false);
    }
  };

  const handleRequestCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken || !newEventTitle.trim() || !newEventDate) return;
    const startIso = new Date(`${newEventDate}T${newEventStart}:00`).toISOString();
    const endIso = new Date(`${newEventDate}T${newEventEnd}:00`).toISOString();
    const title = newEventTitle.trim();
    const location = newEventLocation.trim();
    setPendingAction({
      title: 'Create Calendar Event?',
      description: `Add "${title}" on ${newEventDate} from ${newEventStart} to ${newEventEnd} to your primary Google Calendar?`,
      confirmLabel: 'Create Event',
      execute: async () => {
        try {
          await createCalendarEvent(accessToken, { summary: title, location, startIso, endIso });
          setNewEventTitle('');
          setNewEventLocation('');
          await loadCalendar();
        } catch (err) {
          setCalError(err instanceof Error ? err.message : 'Failed to create event.');
        }
      },
    });
  };

  const handleRequestCreateForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken || !newFormTitle.trim()) return;
    const title = newFormTitle.trim();
    setPendingAction({
      title: 'Create Google Form?',
      description: `Create a new Google Form titled "${title}" in your Google Drive?`,
      confirmLabel: 'Create Form',
      execute: async () => {
        try {
          await createGoogleForm(accessToken, title);
          setNewFormTitle('');
          await loadForms();
        } catch (err) {
          setFormsError(err instanceof Error ? err.message : 'Failed to create form.');
        }
      },
    });
  };

  const handleRequestSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken || !selectedSpace || !newChatText.trim()) return;
    const text = newChatText.trim();
    const spaceName = selectedSpace.displayName || selectedSpace.name;
    setPendingAction({
      title: 'Send Google Chat Message?',
      description: `Post your message to "${spaceName}": "${text.slice(0, 120)}"`,
      confirmLabel: 'Send Message',
      execute: async () => {
        try {
          await sendChatMessage(accessToken, selectedSpace.name, text);
          setNewChatText('');
          await handleOpenSpace(selectedSpace);
        } catch (err) {
          setChatError(err instanceof Error ? err.message : 'Failed to send message.');
        }
      },
    });
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid || !noteTitle.trim()) return;
    setNotesError('');
    try {
      if (editingNoteId) {
        await updateUserNote(uid, editingNoteId, noteTitle, noteBody);
      } else {
        await createUserNote(uid, noteTitle, noteBody);
      }
      setNoteTitle('');
      setNoteBody('');
      setEditingNoteId(null);
      await loadNotes();
    } catch {
      setNotesError('Could not save note. Please try again.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-[#5A7A8A] dark:text-[#84A5B4]"
      >
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateStatic('home');
          }}
          className="hover:text-[#0B1F29] dark:hover:text-[#E6F7F5]"
        >
          Home
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-[#0E2836] dark:text-[#ECFDF5]">Workspace Hub</span>
      </nav>

      <header className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#0F766E] dark:text-[#2DD4BF]">
            Connected Google Workspace &amp; Cloud Sync
          </p>
          <h1 className="font-display mt-1.5 text-balance text-3xl font-bold tracking-tight text-[#0B1F29] sm:text-4xl dark:text-white">
            Calendar, Forms, Chat &amp; Creator Notes
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#426273] dark:text-[#84A5B4]">
            Manage content schedules, feedback forms, team spaces, and private SEO notes in one
            workspace. All changes require your confirmation before running.
          </p>
        </div>

        {user && (
          <div className="flex items-center gap-3 rounded-xl border border-[#C8D6DE] bg-white px-3.5 py-2 dark:border-[#18353F] dark:bg-[#0C1C23]">
            <div className="min-w-0 text-right">
              <p className="truncate text-xs font-semibold text-[#0E2836] dark:text-[#ECFDF5]">
                {user.displayName || user.email}
              </p>
              <p className="truncate text-[11px] text-[#5A7A8A] dark:text-[#84A5B4]">
                {accessToken ? 'Workspace connected' : 'Reconnect for live APIs'}
              </p>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#C8D6DE] text-[#426273] hover:bg-[#DCE7EC] dark:border-[#244B58] dark:text-[#B5CCD6] dark:hover:bg-[#15303B]"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </header>

      {/* Signed-Out Gate (Zero fake/mocked data) */}
      {!user ? (
        <div className="mt-8 overflow-hidden rounded-2xl border border-[#C8D6DE] bg-white text-center dark:border-[#18353F] dark:bg-[#0C1C23]">
          <div className="aspect-[21/7] w-full overflow-hidden bg-[#DCE7EC] dark:bg-[#122933]">
            <SmartImage
              src="/src/assets/images/tools_seo_publishing_1798129337843.webp"
              alt="Modern desktop workstation for connected Google Workspace scheduling and notes"
              width={1120}
              height={373}
              sizes="(max-width: 1024px) 100vw, 896px"
              priority
              className="h-full w-full object-cover"
            />
          </div>
          <div className="p-8 sm:p-10">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1F29] dark:text-white">
              Connect Your Google Account
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#426273] dark:text-[#84A5B4]">
              Signing in with Google unlocks your live Google Calendar events, Google Forms and
              responses, Google Chat spaces, and cloud-synced creator notes &amp; saved map pins.
              Nothing is accessed until you sign in.
            </p>
          {authNotice && (
            <p className="mx-auto mt-4 max-w-md rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              {authNotice}
            </p>
          )}
            <div className="mt-6 flex justify-center">
              <GoogleSignInButton onClick={onSignIn} disabled={signingIn} />
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Workspace sections"
            className="flex flex-wrap items-center gap-1 rounded-xl border border-[#C8D6DE] bg-white p-1 dark:border-[#18353F] dark:bg-[#0C1C23]"
          >
            {(
              [
                { id: 'calendar', label: 'Google Calendar', icon: Calendar },
                { id: 'forms', label: 'Google Forms', icon: FileText },
                { id: 'chat', label: 'Google Chat', icon: MessageSquare },
                { id: 'notes', label: 'Cloud Notes', icon: StickyNote },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#0B1F29] text-white dark:bg-[#DCE7EC] dark:text-[#0B1F29]'
                      : 'text-[#426273] hover:text-[#0B1F29] dark:text-[#84A5B4] dark:hover:text-[#E6F7F5]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Reconnect Banner for Calendar/Forms/Chat when Firebase session exists without active in-memory OAuth token */}
          {!accessToken && activeTab !== 'notes' && (
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center dark:border-amber-900/50 dark:bg-amber-950/30">
              <div className="text-sm text-amber-900 dark:text-amber-200">
                <p className="font-semibold">Reconnect to access live Google Workspace data</p>
                <p className="mt-0.5 text-xs">
                  Access tokens are kept in memory only for security. Click below to refresh your
                  permission for this tab.
                </p>
              </div>
              <GoogleSignInButton
                onClick={onSignIn}
                disabled={signingIn}
                label="Reconnect Google"
              />
            </div>
          )}

          {/* Tab 1: Google Calendar */}
          {activeTab === 'calendar' && accessToken && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-4 rounded-2xl border border-[#C8D6DE] bg-white p-6 lg:col-span-7 dark:border-[#18353F] dark:bg-[#0C1C23]">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-[#0B1F29] dark:text-white">
                    Upcoming Events
                  </h2>
                  <button
                    type="button"
                    onClick={() => void loadCalendar()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#C8D6DE] px-3 py-1.5 text-xs font-medium text-[#284C5E] hover:bg-[#EAF0F3] dark:border-[#244B58] dark:text-[#B5CCD6] dark:hover:bg-[#15303B]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Refresh
                  </button>
                </div>

                {calError && (
                  <p className="rounded-lg border border-[#99DFD7] bg-[#E6F7F5] px-3 py-2 text-xs text-[#115E59] dark:border-[#155E58]/50 dark:bg-[#0B2D2B]/30 dark:text-[#5EEAD4]">
                    {calError}
                  </p>
                )}

                {calLoading ? (
                  <p className="text-xs text-[#5A7A8A]">Loading calendar events...</p>
                ) : events.length === 0 ? (
                  <p className="text-sm text-[#5A7A8A] dark:text-[#84A5B4]">
                    No upcoming events found on your primary calendar.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#DCE6EC] dark:divide-[#18353F]">
                    {events.map((ev) => (
                      <li key={ev.id} className="flex items-start justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="font-medium text-[#0E2836] dark:text-[#ECFDF5]">
                            {ev.summary || '(Untitled event)'}
                          </p>
                          <p className="mt-0.5 text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                            {ev.start?.dateTime
                              ? new Date(ev.start.dateTime).toLocaleString()
                              : ev.start?.date || 'Scheduled'}
                            {ev.location ? ` · ${ev.location}` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingAction({
                              title: 'Delete Calendar Event?',
                              description: `Permanently delete "${ev.summary || 'this event'}" from your Google Calendar?`,
                              confirmLabel: 'Delete Event',
                              destructive: true,
                              execute: async () => {
                                await deleteCalendarEvent(accessToken, ev.id);
                                await loadCalendar();
                              },
                            })
                          }
                          aria-label={`Delete event ${ev.summary || ''}`}
                          className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#84A5B4] hover:bg-[#E6F7F5] hover:text-[#0F766E] dark:hover:bg-[#0B2D2B]/60"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <form
                onSubmit={handleRequestCreateEvent}
                className="space-y-4 rounded-2xl border border-[#C8D6DE] bg-white p-6 lg:col-span-5 dark:border-[#18353F] dark:bg-[#0C1C23]"
              >
                <h2 className="font-display text-lg font-bold text-[#0B1F29] dark:text-white">
                  Schedule New Event
                </h2>
                <div>
                  <label className="block text-xs font-semibold text-[#284C5E] dark:text-[#B5CCD6]">
                    Event Title
                  </label>
                  <input
                    type="text"
                    required
                    value={newEventTitle}
                    onChange={(e) => setNewEventTitle(e.target.value)}
                    placeholder="e.g., Content & SEO Review"
                    className="mt-1 w-full rounded-lg border border-[#B0C4CF] bg-white px-3 py-2 text-sm dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-3 sm:col-span-1">
                    <label className="block text-xs font-semibold text-[#284C5E] dark:text-[#B5CCD6]">
                      Date
                    </label>
                    <input
                      type="date"
                      required
                      value={newEventDate}
                      onChange={(e) => setNewEventDate(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#B0C4CF] bg-white px-2.5 py-2 text-xs dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#284C5E] dark:text-[#B5CCD6]">
                      Start
                    </label>
                    <input
                      type="time"
                      required
                      value={newEventStart}
                      onChange={(e) => setNewEventStart(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#B0C4CF] bg-white px-2.5 py-2 text-xs dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#284C5E] dark:text-[#B5CCD6]">
                      End
                    </label>
                    <input
                      type="time"
                      required
                      value={newEventEnd}
                      onChange={(e) => setNewEventEnd(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#B0C4CF] bg-white px-2.5 py-2 text-xs dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#284C5E] dark:text-[#B5CCD6]">
                    Location (Optional)
                  </label>
                  <input
                    type="text"
                    value={newEventLocation}
                    onChange={(e) => setNewEventLocation(e.target.value)}
                    placeholder="City or video call link"
                    className="mt-1 w-full rounded-lg border border-[#B0C4CF] bg-white px-3 py-2 text-sm dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0B1F29] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F766E] dark:bg-[#DCE7EC] dark:text-[#0B1F29] dark:hover:bg-[#0D9488] dark:hover:text-white"
                >
                  <Plus className="h-4 w-4" />
                  Create Calendar Event
                </button>
              </form>
            </div>
          )}

          {/* Tab 2: Google Forms */}
          {activeTab === 'forms' && accessToken && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-4 rounded-2xl border border-[#C8D6DE] bg-white p-6 lg:col-span-5 dark:border-[#18353F] dark:bg-[#0C1C23]">
                <form onSubmit={handleRequestCreateForm} className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={newFormTitle}
                    onChange={(e) => setNewFormTitle(e.target.value)}
                    placeholder="New Google Form title..."
                    className="min-w-0 flex-1 rounded-lg border border-[#B0C4CF] bg-white px-3 py-2 text-sm dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
                  />
                  <button
                    type="submit"
                    className="shrink-0 cursor-pointer rounded-lg bg-[#0B1F29] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0F766E] dark:bg-[#DCE7EC] dark:text-[#0B1F29]"
                  >
                    Create
                  </button>
                </form>

                {formsError && (
                  <p className="rounded-lg border border-[#99DFD7] bg-[#E6F7F5] px-3 py-2 text-xs text-[#115E59] dark:border-[#155E58]/50 dark:bg-[#0B2D2B]/30 dark:text-[#5EEAD4]">
                    {formsError}
                  </p>
                )}

                {formsLoading ? (
                  <p className="text-xs text-[#5A7A8A]">Loading forms from Google Drive...</p>
                ) : forms.length === 0 ? (
                  <p className="text-sm text-[#5A7A8A] dark:text-[#84A5B4]">
                    No Google Forms found in your Drive yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#DCE6EC] dark:divide-[#18353F]">
                    {forms.map((file) => (
                      <li key={file.id} className="flex items-center justify-between gap-2 py-2.5">
                        <button
                          type="button"
                          onClick={() => void handleOpenForm(file)}
                          className="min-w-0 flex-1 cursor-pointer text-left text-sm font-medium text-[#0E2836] hover:text-[#0F766E] dark:text-[#ECFDF5] dark:hover:text-[#2DD4BF]"
                        >
                          <span className="block truncate">{file.name}</span>
                        </button>
                        {file.webViewLink && (
                          <a
                            href={file.webViewLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${file.name} in Google Forms`}
                            className="shrink-0 text-[#84A5B4] hover:text-[#0E2836] dark:hover:text-[#E6F7F5]"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-2xl border border-[#C8D6DE] bg-white p-6 lg:col-span-7 dark:border-[#18353F] dark:bg-[#0C1C23]">
                <h2 className="font-display text-lg font-bold text-[#0B1F29] dark:text-white">
                  Form Details &amp; Responses
                </h2>
                {formDetailLoading ? (
                  <p className="mt-3 text-xs text-[#5A7A8A]">Loading form details...</p>
                ) : !selectedForm ? (
                  <p className="mt-3 text-sm text-[#5A7A8A] dark:text-[#84A5B4]">
                    Select any Google Form on the left to inspect its items and response count.
                  </p>
                ) : (
                  <div className="mt-4 space-y-4">
                    <div>
                      <h3 className="text-base font-semibold text-[#0E2836] dark:text-[#ECFDF5]">
                        {selectedForm.form.info?.title || 'Untitled Form'}
                      </h3>
                      <p className="mt-1 text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                        {selectedForm.form.items?.length ?? 0} question(s) ·{' '}
                        {selectedForm.responses.length} recent response(s)
                      </p>
                    </div>
                    {selectedForm.form.responderUri && (
                      <a
                        href={selectedForm.form.responderUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:underline dark:text-[#2DD4BF]"
                      >
                        <span>Open Responder Link</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {selectedForm.responses.length > 0 && (
                      <ul className="divide-y divide-[#DCE6EC] border-t border-[#DCE6EC] pt-3 dark:divide-[#18353F] dark:border-[#18353F]">
                        {selectedForm.responses.map((resItem, idx) => (
                          <li key={resItem.responseId || idx} className="py-2 text-xs text-[#426273] dark:text-[#84A5B4]">
                            Response {idx + 1}
                            {resItem.respondentEmail ? ` · ${resItem.respondentEmail}` : ''}
                            {resItem.lastSubmittedTime
                              ? ` · ${new Date(resItem.lastSubmittedTime).toLocaleString()}`
                              : ''}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 3: Google Chat */}
          {activeTab === 'chat' && accessToken && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-4 rounded-2xl border border-[#C8D6DE] bg-white p-6 lg:col-span-5 dark:border-[#18353F] dark:bg-[#0C1C23]">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-[#0B1F29] dark:text-white">
                    Chat Spaces
                  </h2>
                  <button
                    type="button"
                    onClick={() => void loadChat()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#C8D6DE] px-3 py-1.5 text-xs font-medium text-[#284C5E] hover:bg-[#EAF0F3] dark:border-[#244B58] dark:text-[#B5CCD6] dark:hover:bg-[#15303B]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Refresh
                  </button>
                </div>

                {chatAppMissing ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                    <p className="font-semibold">Google Chat App Setup Required</p>
                    <p className="mt-1">{chatError}</p>
                    <a
                      href={`https://console.cloud.google.com/apis/api/chat.googleapis.com/hangouts-chat?project=${FIREBASE_PROJECT_ID}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 font-semibold underline"
                    >
                      Configure Chat app in Cloud Console
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                ) : chatError ? (
                  <p className="rounded-lg border border-[#99DFD7] bg-[#E6F7F5] px-3 py-2 text-xs text-[#115E59] dark:border-[#155E58]/50 dark:bg-[#0B2D2B]/30 dark:text-[#5EEAD4]">
                    {chatError}
                  </p>
                ) : null}

                {chatLoading ? (
                  <p className="text-xs text-[#5A7A8A]">Loading Google Chat spaces...</p>
                ) : spaces.length === 0 && !chatError ? (
                  <p className="text-sm text-[#5A7A8A] dark:text-[#84A5B4]">
                    No Google Chat spaces available for this account.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#DCE6EC] dark:divide-[#18353F]">
                    {spaces.map((space) => (
                      <li key={space.name}>
                        <button
                          type="button"
                          onClick={() => void handleOpenSpace(space)}
                          className={`w-full cursor-pointer py-2.5 text-left text-sm transition-colors ${
                            selectedSpace?.name === space.name
                              ? 'font-semibold text-[#0F766E] dark:text-[#2DD4BF]'
                              : 'font-medium text-[#0E2836] hover:text-[#0F766E] dark:text-[#ECFDF5] dark:hover:text-[#2DD4BF]'
                          }`}
                        >
                          {space.displayName || space.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <p className="border-t border-[#DCE6EC] pt-3 text-[11px] text-[#5A7A8A] dark:border-[#18353F] dark:text-[#84A5B4]">
                  Note: Google Chat API requires a Business or Enterprise Google Workspace account
                  with the Chat app configured in Cloud Console.
                </p>
              </div>

              <div className="flex flex-col rounded-2xl border border-[#C8D6DE] bg-white p-6 lg:col-span-7 dark:border-[#18353F] dark:bg-[#0C1C23]">
                <h2 className="font-display text-lg font-bold text-[#0B1F29] dark:text-white">
                  {selectedSpace ? selectedSpace.displayName || selectedSpace.name : 'Messages'}
                </h2>

                {!selectedSpace ? (
                  <p className="mt-3 text-sm text-[#5A7A8A] dark:text-[#84A5B4]">
                    Select a Chat space on the left to read or send messages.
                  </p>
                ) : (
                  <>
                    <div className="mt-4 max-h-72 flex-1 space-y-3 overflow-y-auto">
                      {messagesLoading ? (
                        <p className="text-xs text-[#5A7A8A]">Loading messages...</p>
                      ) : messages.length === 0 ? (
                        <p className="text-xs text-[#5A7A8A]">No messages in this space yet.</p>
                      ) : (
                        messages.map((msg) => (
                          <div
                            key={msg.name}
                            className="rounded-xl border border-[#DCE6EC] bg-[#EAF0F3] p-3 dark:border-[#18353F] dark:bg-[#122933]"
                          >
                            <p className="text-[11px] font-semibold text-[#5A7A8A] dark:text-[#84A5B4]">
                              {msg.sender?.displayName || 'Workspace User'}
                            </p>
                            <p className="mt-1 text-sm text-[#0E2836] dark:text-[#ECFDF5]">
                              {msg.text || '(No text content)'}
                            </p>
                          </div>
                        ))
                      )}
                    </div>

                    <form onSubmit={handleRequestSendChat} className="mt-4 flex gap-2">
                      <input
                        type="text"
                        required
                        value={newChatText}
                        onChange={(e) => setNewChatText(e.target.value)}
                        placeholder="Write a message..."
                        className="min-w-0 flex-1 rounded-lg border border-[#B0C4CF] bg-white px-3 py-2 text-sm dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
                      />
                      <button
                        type="submit"
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0B1F29] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E] dark:bg-[#DCE7EC] dark:text-[#0B1F29]"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Send
                      </button>
                    </form>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Tab 4: Cloud Notes (Firestore) + Google Keep Enterprise Notice */}
          {activeTab === 'notes' && (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl border border-[#C8D6DE] bg-[#EAF0F3] p-4 text-xs leading-relaxed text-[#426273] dark:border-[#18353F] dark:bg-[#122933]/60 dark:text-[#84A5B4]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#5A7A8A]" />
                <p>
                  <strong>About Google Keep:</strong> The official Google Keep API is restricted to
                  enterprise Workspace accounts with domain-wide delegation. Your personal notes
                  below are securely saved in your private cloud database synced with your Google
                  account.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form
                  onSubmit={(e) => void handleSaveNote(e)}
                  className="space-y-3 rounded-2xl border border-[#C8D6DE] bg-white p-6 lg:col-span-5 dark:border-[#18353F] dark:bg-[#0C1C23]"
                >
                  <h2 className="font-display text-lg font-bold text-[#0B1F29] dark:text-white">
                    {editingNoteId ? 'Edit Note' : 'New Cloud Note'}
                  </h2>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    placeholder="Note title..."
                    className="w-full rounded-lg border border-[#B0C4CF] bg-white px-3 py-2 text-sm dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
                  />
                  <textarea
                    rows={6}
                    maxLength={5000}
                    value={noteBody}
                    onChange={(e) => setNoteBody(e.target.value)}
                    placeholder="SEO keywords, blog outlines, photo prompts..."
                    className="w-full rounded-lg border border-[#B0C4CF] bg-white p-3 text-sm dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
                  />
                  {notesError && (
                    <p className="text-xs text-[#0F766E] dark:text-[#2DD4BF]">{notesError}</p>
                  )}
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 cursor-pointer rounded-lg bg-[#0B1F29] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F766E] dark:bg-[#DCE7EC] dark:text-[#0B1F29]"
                    >
                      {editingNoteId ? 'Update Note' : 'Save Note'}
                    </button>
                    {editingNoteId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNoteId(null);
                          setNoteTitle('');
                          setNoteBody('');
                        }}
                        className="cursor-pointer rounded-lg border border-[#B0C4CF] px-3 py-2 text-xs font-medium dark:border-[#244B58]"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <div className="rounded-2xl border border-[#C8D6DE] bg-white p-6 lg:col-span-7 dark:border-[#18353F] dark:bg-[#0C1C23]">
                  <h2 className="font-display text-lg font-bold text-[#0B1F29] dark:text-white">
                    Saved Notes ({notes.length})
                  </h2>
                  {notesLoading ? (
                    <p className="mt-3 text-xs text-[#5A7A8A]">Loading notes...</p>
                  ) : notes.length === 0 ? (
                    <p className="mt-3 text-sm text-[#5A7A8A] dark:text-[#84A5B4]">
                      No notes saved yet. Create your first SEO or creator note on the left.
                    </p>
                  ) : (
                    <ul className="mt-4 divide-y divide-[#DCE6EC] dark:divide-[#18353F]">
                      {notes.map((note) => (
                        <li key={note.id} className="flex items-start justify-between gap-3 py-3">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNoteId(note.id);
                              setNoteTitle(note.title);
                              setNoteBody(note.body);
                            }}
                            className="min-w-0 flex-1 cursor-pointer text-left"
                          >
                            <p className="font-medium text-[#0E2836] hover:text-[#0F766E] dark:text-[#ECFDF5] dark:hover:text-[#2DD4BF]">
                              {note.title}
                            </p>
                            {note.body && (
                              <p className="mt-1 line-clamp-2 text-xs text-[#426273] dark:text-[#84A5B4]">
                                {note.body}
                              </p>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingAction({
                                title: 'Delete Cloud Note?',
                                description: `Delete "${note.title}" permanently from your cloud notes?`,
                                confirmLabel: 'Delete Note',
                                destructive: true,
                                execute: async () => {
                                  await deleteUserNote(uid, note.id);
                                  if (editingNoteId === note.id) {
                                    setEditingNoteId(null);
                                    setNoteTitle('');
                                    setNoteBody('');
                                  }
                                  await loadNotes();
                                },
                              })
                            }
                            aria-label={`Delete note ${note.title}`}
                            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#84A5B4] hover:bg-[#E6F7F5] hover:text-[#0F766E] dark:hover:bg-[#0B2D2B]/60"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingAction)}
        title={pendingAction?.title || ''}
        description={pendingAction?.description || ''}
        confirmLabel={pendingAction?.confirmLabel}
        destructive={pendingAction?.destructive}
        busy={actionBusy}
        onConfirm={() => void runConfirmedAction()}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
