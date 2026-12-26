import { useState } from "react";
import { format, parseISO } from "date-fns";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faClock,
  faPenToSquare,
  faPlus,
  faX,
} from "@fortawesome/free-solid-svg-icons";

import { isMultiDay, sortItems } from "../../features/sessions/itemUtils";
import ItemRow from "./ItemRow";
import SessionEditForm from "./SessionEditForm";
import "./Event.css";

const formatDay = (date) => format(parseISO(date), "EEE d MMM yyyy");

function getDateText(session) {
  if (!session.allocated_date) return "No date";
  if (!isMultiDay(session)) return formatDay(session.allocated_date);
  return `${formatDay(session.allocated_date)} – ${formatDay(session.end_date)}`;
}

export default function EventModal({
  session,
  onCompletionUpdate,
  onClose,
  onSelectionOpen,
  onEventDeletion,
}) {
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return (
      <SessionEditForm session={session} onClose={() => setIsEditing(false)} />
    );
  }

  const items = sortItems(session);
  const doneCount = items.filter((item) => item.completed).length;

  return (
    <div className="event-modal">
      <div className="event-modal__row event-modal__row--small">
        <div className="event-modal__row-left">
          <h2>{session.title}</h2>
          <button
            className="btn-subtle"
            onClick={onCompletionUpdate}
            title={session.completed ? "Mark as not done" : "Mark as done"}
            aria-label={session.completed ? "Mark as not done" : "Mark as done"}
          >
            <FontAwesomeIcon
              className="event-modal__badge"
              icon={session.completed ? faCheck : faClock}
            />
          </button>
        </div>
        <div className="event-modal__row-right">
          <button
            className="btn btn-icon"
            onClick={() => setIsEditing(true)}
            title="Edit session"
            aria-label="Edit session"
          >
            <FontAwesomeIcon icon={faPenToSquare} />
          </button>
          <button
            className="btn btn-icon"
            onClick={onClose}
            aria-label="Close session"
          >
            <FontAwesomeIcon icon={faX} />
          </button>
        </div>
      </div>

      <p className="event-modal__subtle-text">
        {getDateText(session)}
        {items.length > 0 && ` · ${doneCount}/${items.length} done`}
      </p>
      {session.notes && <p className="event-modal__notes">{session.notes}</p>}

      <div className="event-modal__items">
        {items.map((item) => (
          <ItemRow
            key={item.id}
            item={item}
            session={session}
            onUnassign={onEventDeletion}
          />
        ))}
      </div>

      <button className="btn btn-sm" onClick={onSelectionOpen}>
        <FontAwesomeIcon icon={faPlus} /> Add from backlog
      </button>
    </div>
  );
}
