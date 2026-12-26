import { useState } from "react";
import { format, isSameMonth, isToday } from "date-fns";

import {
  dropOnDay,
  endDrag,
  startDrag,
} from "../../features/sessions/dragDrop";
import {
  formatTime,
  getCategory,
  getItemDate,
  sortItems,
} from "../../features/sessions/itemUtils";
import { useSessionStore } from "../../features/sessions/sessionStore";
import EventChip from "../event/EventChip";
import { onActivate } from "../event/onActivate";

// `month` is only passed in month view, to fade days outside it
export default function DayCell({ day, sessions = [], month, showItems }) {
  const setEditingItemId = useSessionStore((s) => s.setEditingItemId);
  const dragging = useSessionStore((s) => s.dragging);
  const [isDragOver, setIsDragOver] = useState(false);
  const dateString = format(day, "yyyy-MM-dd");

  const allocatedSessions = sessions.filter((session) => {
    if (!session.allocated_date) return false;

    const start = session.allocated_date;
    const end = session.end_date || start;

    return dateString >= start && dateString <= end;
  });

  const handleDragOver = (e) => {
    if (!dragging) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    // Moving onto a child also fires dragleave
    if (!e.currentTarget.contains(e.relatedTarget)) setIsDragOver(false);
  };

  const handleDrop = (e) => {
    if (!dragging) return;
    e.preventDefault();
    setIsDragOver(false);
    const target = e.target.closest("[data-session-id]");
    dropOnDay(dragging, dateString, target?.dataset.sessionId);
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={
        "calendar-day" +
        (month && !isSameMonth(day, month) ? " other-month" : "") +
        (isToday(day) ? " today" : "") +
        (isDragOver && dragging ? " drag-over" : "")
      }
    >
      <div className="day-heading">
        <span className="day-number">{format(day, "d")}</span>
        <span className="day-weekday">{format(day, "EEE")}</span>
      </div>

      <div className="day-events">
        {allocatedSessions.map((session) => (
          <div
            key={session.id}
            className="day-session"
            data-session-id={session.id}
          >
            <EventChip session={session} date={dateString} />

            {showItems &&
              sortItems(session)
                .filter((item) => getItemDate(item, session) === dateString)
                .map((item) => (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    draggable
                    onDragStart={(e) =>
                      startDrag(e, { type: "item", id: item.id })
                    }
                    onDragEnd={endDrag}
                    onKeyDown={onActivate(() => setEditingItemId(item.id))}
                    className={`day-item ${item.completed ? "completed" : ""}`}
                    style={{ borderLeftColor: getCategory(item).color }}
                    onClick={() => setEditingItemId(item.id)}
                  >
                    {item.event_time && (
                      <span className="day-item__time">
                        {formatTime(item.event_time)}
                      </span>
                    )}{" "}
                    {item.title}
                  </div>
                ))}
          </div>
        ))}
      </div>
    </div>
  );
}
