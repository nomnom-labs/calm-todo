import { useState } from "react";
import { format, parseISO } from "date-fns";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faInbox,
  faLink,
  faPenToSquare,
} from "@fortawesome/free-solid-svg-icons";

import {
  formatTime,
  getCategory,
  getItemDate,
  getLinkLabel,
  isMultiDay,
  isUrl,
} from "../../features/sessions/itemUtils";
import { useSessionStore } from "../../features/sessions/sessionStore";
import DragHandle from "./DragHandle";
import "./ItemRow.css";

// `session` is left out for unassigned items, which have no day or time yet.
// Passing `onDropped` makes the row draggable onto the calendar.
export default function ItemRow({ item, session, onUnassign, onDropped }) {
  const updateEvent = useSessionStore((s) => s.updateEvent);
  const setEditingItemId = useSessionStore((s) => s.setEditingItemId);
  const [saving, setSaving] = useState(false);

  const category = getCategory(item);
  const time = session && formatTime(item.event_time);
  const day =
    session &&
    isMultiDay(session) &&
    format(parseISO(getItemDate(item, session)), "EEE d MMM");

  const handleToggle = async () => {
    setSaving(true);
    try {
      await updateEvent(item.id, { completed: !item.completed });
    } catch (error) {
      console.error("Failed to update item:", error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className={`item-row ${item.completed ? "completed" : ""}`}
      data-drag-preview
    >
      {onDropped && (
        <DragHandle type="item" id={item.id} onDropped={onDropped} />
      )}
      <input
        type="checkbox"
        checked={Boolean(item.completed)}
        onChange={handleToggle}
        disabled={saving}
        aria-label={`Mark ${item.title} as done`}
      />

      <div className="item-row__body">
        <span className="item-row__title">{item.title}</span>

        <div className="item-row__meta">
          {(day || time) && (
            <span>{[day, time].filter(Boolean).join(", ")}</span>
          )}
          <span
            className="item-row__category"
            style={{ background: category.color }}
          >
            {category.name}
          </span>
          {isUrl(item.location) ? (
            <a href={item.location} target="_blank" rel="noopener noreferrer">
              <FontAwesomeIcon icon={faLink} /> {getLinkLabel(item.location)}
            </a>
          ) : (
            item.location && <span>{item.location}</span>
          )}
        </div>
      </div>

      {onUnassign && (
        <button
          className="btn-subtle item-row__action"
          onClick={() => onUnassign(item.id)}
          title="Move to unassigned"
          aria-label={`Move ${item.title} to unassigned`}
        >
          <FontAwesomeIcon icon={faInbox} />
        </button>
      )}
      <button
        className="btn-subtle item-row__action"
        onClick={() => setEditingItemId(item.id)}
        title="Edit"
        aria-label={`Edit ${item.title}`}
      >
        <FontAwesomeIcon icon={faPenToSquare} />
      </button>
    </div>
  );
}
