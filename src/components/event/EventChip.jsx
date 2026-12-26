import { endDrag, startDrag } from "../../features/sessions/dragDrop";
import { useSessionStore } from "../../features/sessions/sessionStore";
import { onActivate } from "./onActivate";
import "./Event.css";

export default function EventChip({ session, date }) {
  const setActiveSession = useSessionStore((s) => s.setActiveSession);

  const items = session.session_events ?? [];
  const doneCount = items.filter((item) => item.completed).length;
  const open = () => setActiveSession(session);

  // Not a <button>: Firefox does not reliably drag those
  return (
    <div
      className={`event-chip ${session.completed ? "completed" : ""}`}
      role="button"
      tabIndex={0}
      onClick={open}
      onKeyDown={onActivate(open)}
      title={session.title}
      draggable
      onDragStart={(e) =>
        startDrag(e, { type: "session", id: session.id, fromDate: date })
      }
      onDragEnd={endDrag}
    >
      <span className="event-chip__title">{session.title}</span>
      {items.length > 0 && (
        <span className="event-chip__count">
          {doneCount}/{items.length}
        </span>
      )}
    </div>
  );
}
