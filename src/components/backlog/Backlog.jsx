import { useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faX } from "@fortawesome/free-solid-svg-icons";

import { sortItems } from "../../features/sessions/itemUtils";
import { INBOX_TITLE } from "../../features/sessions/sessionService";
import { useSessionStore } from "../../features/sessions/sessionStore";
import BacklogGroup from "./BacklogGroup";
import "./Backlog.css";

// Full-screen list of sessions without a date, then items without a session
export default function Backlog({ onClose }) {
  const sessions = useSessionStore((s) => s.sessions);
  const isModalOpen = useSessionStore(
    (s) => s.activeSession !== null || s.editingItemId !== null,
  );

  const isDragging = useSessionStore((s) => s.dragging !== null);

  const undatedSessions = sessions.filter(
    (session) => !session.allocated_date && session.title !== INBOX_TITLE,
  );
  const unassignedItems =
    sessions.find((session) => session.title === INBOX_TITLE)?.session_events ??
    [];

  // Keep the calendar behind from scrolling, except while dragging onto it
  useEffect(() => {
    if (isDragging) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isDragging]);

  useEffect(() => {
    // An open modal sits on top, so Escape should not close what is
    // behind it
    if (isModalOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen, onClose]);

  return (
    <div
      className={`backlog ${isDragging ? "dragging" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Backlog"
    >
      <div className="backlog__inner">
        <div className="backlog__header">
          <div>
            <h2>Backlog</h2>
            <p className="backlog__hint">
              Drag a session or item by its handle to place it on the calendar.
            </p>
          </div>
          <button
            className="btn btn-icon"
            onClick={onClose}
            aria-label="Close backlog"
            autoFocus
          >
            <FontAwesomeIcon icon={faX} />
          </button>
        </div>

        {undatedSessions.map((session) => (
          <BacklogGroup
            key={session.id}
            title={session.title}
            items={sortItems(session)}
            session={session}
            onDropped={onClose}
          />
        ))}

        <BacklogGroup
          title="Unassigned"
          items={unassignedItems}
          onDropped={onClose}
          defaultOpen
        />
      </div>
    </div>
  );
}
