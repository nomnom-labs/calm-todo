import { create } from "zustand";
import { 
  INBOX_TITLE,
  createEvent as createEventService,
  createSession as createSessionService,
  deleteEvent as deleteEventService,
  getOrCreateInbox,
  updateSession as updateSessionService,
  updateEvent as updateEventService,
} from "./sessionService";

export const useSessionStore = create((set, get) => ({
  sessions: [],
  activeSession: null,
  editingItemId: null,
  dragging: null,
  loading: false,
  error: null,

  setSessions: (sessions) =>
    set({
      sessions,
    }),

  setLoading: (loading) =>
    set({
      loading,
    }),

  setError: (error) =>
    set({
      error,
    }),

  addSession: (session) =>
    set((state) => ({
      sessions: [...state.sessions, session],
    })),

  createSession: async (session) => {
    const created = await createSessionService(session);
    const newSession = { ...created, session_events: [] };

    get().addSession(newSession);

    return newSession;
  },

  // Adds an item to the backlog, creating the inbox session if needed
  createItem: async (item) => {
    let inbox = get().sessions.find((session) => session.title === INBOX_TITLE);

    if (!inbox) {
      inbox = await getOrCreateInbox();
    }

    const newItem = await createEventService({ ...item, session_id: inbox.id });

    set((state) => {
      const isLoaded = state.sessions.some((session) => session.id === inbox.id);
      const sessions = isLoaded ? state.sessions : [...state.sessions, inbox];

      return {
        sessions: sessions.map((session) =>
          session.id === inbox.id
            ? {
                ...session,
                session_events: [...(session.session_events ?? []), newItem],
              }
            : session,
        ),
      };
    });

    return newItem;
  },

  updateSession: async (id, updates) => {
      const updatedSession = await updateSessionService(id, updates);

      set((state) => ({
          sessions: state.sessions.map((session) =>
              session.id === id
                  ? {
                      ...session,
                      ...updatedSession,
                  }
                  : session
          ),

          activeSession:
              state.activeSession?.id === id
                  ? {
                      ...state.activeSession,
                      ...updatedSession,
                  }
                  : state.activeSession,
      }));

      return updatedSession;
    },  

  updateEvent: async (id, updates) => {
  const updatedEvent = await updateEventService(id, updates);

  set((state) => {
    const updatedSessions = state.sessions.map((session) => {
      // Same session: update in place so the item keeps its position
      if (
        session.id === updatedEvent.session_id &&
        session.session_events?.some((event) => event.id === id)
      ) {
        return {
          ...session,
          session_events: session.session_events.map((event) =>
            event.id === id ? updatedEvent : event
          ),
        };
      }

      // Remove the event from this session
      const remainingEvents =
        session.session_events?.filter(
          (event) => event.id !== id
        ) || [];

      // Add it to its new session
      if (session.id === updatedEvent.session_id) {
        return {
          ...session,
          session_events: [
            ...remainingEvents,
            updatedEvent,
          ],
        };
      }

      return {
        ...session,
        session_events: remainingEvents,
      };
    });

    // Find the updated active session from the newly updated sessions
    const updatedActiveSession =
      state.activeSession
        ? updatedSessions.find(
            (session) => session.id === state.activeSession.id
          ) || null
        : null;

    return {
      sessions: updatedSessions,
      activeSession: updatedActiveSession,
    };
  });

  return updatedEvent;
},

    deleteEvent: async (id) => {
      await deleteEventService(id);

      const withoutEvent = (session) => ({
        ...session,
        session_events: session.session_events?.filter(
          (event) => event.id !== id
        ),
      });

      set((state) => ({
        sessions: state.sessions.map(withoutEvent),
        activeSession: state.activeSession && withoutEvent(state.activeSession),
      }));
    },

    setDragging: (dragging) =>
      set({
        dragging,
      }),

    setEditingItemId: (id) =>
      set({
        editingItemId: id,
      }),

    deleteSession: (id) =>
      set((state) => ({
        sessions: state.sessions.filter((session) => session.id !== id),
      })),

    setActiveSession: (session) =>
      set({
        activeSession: session,
      }),
  }));
