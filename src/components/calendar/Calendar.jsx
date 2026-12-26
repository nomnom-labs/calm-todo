import { useState } from "react";

import CalendarHeader from "./CalendarHeader";
import CalendarGrid from "./CalendarGrid";
import EventEditModal from "../event/EventEditModal";
import EventModal from "../event/EventModal";
import EventSelectionList from "../event/EventSelectionList";
import { INBOX_TITLE } from "../../features/sessions/sessionService";
import { useSessionStore } from "../../features/sessions/sessionStore";
import "./Calendar.css";

export default function Calendar() {
  const {
    sessions,
    activeSession,
    setActiveSession,
    editingItemId,
    setEditingItemId,
    updateSession,
    updateEvent,
    error,
    setError,
  } = useSessionStore();
  const [isEventSelectionOpen, setIsEventSelectionOpen] = useState(false);

  const backlogSession = sessions.find(
    (session) => session.title === INBOX_TITLE,
  );

  // The item being edited, wherever it lives (a session or the backlog)
  const editingSession = sessions.find((session) =>
    session.session_events?.some((event) => event.id === editingItemId),
  );
  const editingItem = editingSession?.session_events.find(
    (event) => event.id === editingItemId,
  );

  const handleCompletionUpdate = async () => {
    await updateSession(activeSession.id, {
      completed: !activeSession.completed,
    });
  };

  const handleEventDeletion = async (eventId) => {
    if (!backlogSession) return;
    await updateEvent(eventId, { session_id: backlogSession.id });
  };

  const handleEventInsertion = async (eventId) => {
    await updateEvent(eventId, {
      session_id: activeSession.id,
      event_date: activeSession.allocated_date,
    });
  };

  const handleSessionClose = () => {
    setActiveSession(null);
    setIsEventSelectionOpen(false);
  };

  return (
    <section className="calendar-section">
      <CalendarHeader />

      {error && (
        <div className="calendar-error" role="alert">
          {error}
          <button className="btn-subtle" onClick={() => setError(null)}>
            Dismiss
          </button>
        </div>
      )}

      <div className="calendar-table-wrapper">
        <CalendarGrid />
      </div>

      {activeSession && (
        <div className="event-modal__wrapper">
          <EventModal
            key={activeSession.id}
            session={activeSession}
            onCompletionUpdate={handleCompletionUpdate}
            onClose={handleSessionClose}
            onSelectionOpen={() => setIsEventSelectionOpen(true)}
            onEventDeletion={handleEventDeletion}
          />
        </div>
      )}

      {activeSession && isEventSelectionOpen && (
        <div className="event-modal__wrapper event-modal__wrapper-small">
          <EventSelectionList
            session={backlogSession?.session_events ?? []}
            onSelectionClose={() => setIsEventSelectionOpen(false)}
            onEventInsertion={handleEventInsertion}
          />
        </div>
      )}

      {editingItem && (
        <div className="event-modal__wrapper event-modal__wrapper-small">
          <EventEditModal
            key={editingItem.id}
            event={editingItem}
            session={editingSession}
            onEditClose={() => setEditingItemId(null)}
          />
        </div>
      )}
    </section>
  );
}
