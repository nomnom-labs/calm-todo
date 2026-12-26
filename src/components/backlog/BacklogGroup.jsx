import { useId, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronDown,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";

import { useSessionStore } from "../../features/sessions/sessionStore";
import DragHandle from "../event/DragHandle";
import ItemRow from "../event/ItemRow";

// `session` is left out for the group of items that belong to no session
export default function BacklogGroup({
  title,
  items,
  session,
  onDropped,
  defaultOpen = false,
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <section className="backlog-group">
      <h3 className="backlog-group__heading" data-drag-preview>
        {session && (
          <DragHandle type="session" id={session.id} onDropped={onDropped} />
        )}
        <button
          className="backlog-group__toggle"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-controls={contentId}
        >
          <FontAwesomeIcon
            icon={isOpen ? faChevronDown : faChevronRight}
            fixedWidth
          />
          <span
            className={`backlog-group__title ${session?.completed ? "completed" : ""}`}
          >
            {title}
          </span>
          <span className="backlog-group__count">{items.length}</span>
        </button>
      </h3>

      <div id={contentId} className="backlog-group__content" hidden={!isOpen}>
        {session && <SessionActions session={session} />}

        {items.length === 0 ? (
          <p className="backlog-group__empty">No items.</p>
        ) : (
          <ul className="backlog-group__list">
            {items.map((item) => (
              <li key={item.id}>
                <ItemRow item={item} session={session} onDropped={onDropped} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function SessionActions({ session }) {
  const updateSession = useSessionStore((s) => s.updateSession);
  const setActiveSession = useSessionStore((s) => s.setActiveSession);

  const [date, setDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleSchedule = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFailed(false);
    try {
      // Clear any old end date, which could fall before the new start
      await updateSession(session.id, { allocated_date: date, end_date: null });
    } catch (error) {
      console.error("Failed to schedule session:", error);
      setFailed(true);
      setSaving(false);
    }
  };

  return (
    <div className="backlog-group__actions">
      <form className="backlog-group__schedule" onSubmit={handleSchedule}>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-label={`Date for ${session.title}`}
          required
        />
        <button className="btn btn-sm" type="submit" disabled={saving || !date}>
          Schedule
        </button>
      </form>

      <button className="btn btn-sm" onClick={() => setActiveSession(session)}>
        Open / edit
      </button>

      {failed && (
        <p className="backlog-group__error" role="alert">
          Could not schedule session. Try again.
        </p>
      )}
    </div>
  );
}
