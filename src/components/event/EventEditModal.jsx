import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faX } from "@fortawesome/free-solid-svg-icons";

import {
  CATEGORIES,
  formatTime,
  getItemDate,
} from "../../features/sessions/itemUtils";
import { INBOX_TITLE } from "../../features/sessions/sessionService";
import { useSessionStore } from "../../features/sessions/sessionStore";
import "./EditForm.css";

export default function EventEditModal({ event, session, onEditClose }) {
  const sessions = useSessionStore((s) => s.sessions);
  const updateEvent = useSessionStore((s) => s.updateEvent);
  const deleteEvent = useSessionStore((s) => s.deleteEvent);

  const [title, setTitle] = useState(event.title);
  const [sessionId, setSessionId] = useState(session.id);
  const [date, setDate] = useState(getItemDate(event, session) ?? "");
  const [time, setTime] = useState(formatTime(event.event_time));
  const [category, setCategory] = useState(
    event.category in CATEGORIES ? event.category : "general",
  );
  const [location, setLocation] = useState(event.location ?? "");
  const [completed, setCompleted] = useState(Boolean(event.completed));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const targetSession = sessions.find((s) => s.id === sessionId) ?? session;
  const isUnassigned = targetSession.title === INBOX_TITLE;
  const inbox = sessions.find((s) => s.title === INBOX_TITLE);
  const realSessions = sessions.filter((s) => s.title !== INBOX_TITLE);

  const handleSessionChange = (id) => {
    const newSession = sessions.find((s) => s.id === id);
    setSessionId(id);
    setDate(newSession.allocated_date ?? "");
  };

  const run = async (action, failureMessage) => {
    setSaving(true);
    setError("");
    try {
      await action();
      onEditClose();
    } catch (err) {
      console.error(failureMessage, err);
      setError(failureMessage);
      setSaving(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const updates = {
      title: title.trim(),
      session_id: sessionId,
      category,
      location: location.trim(),
      completed,
    };
    // Hidden fields keep their stored values
    if (!isUnassigned) updates.event_time = time || null;
    if (targetSession.allocated_date) updates.event_date = date || null;

    run(() => updateEvent(event.id, updates), "Could not save. Try again.");
  };

  const handleDelete = () => {
    if (!window.confirm(`Delete "${event.title}" permanently?`)) return;
    run(() => deleteEvent(event.id), "Could not delete. Try again.");
  };

  return (
    <form className="edit-form" onSubmit={handleSubmit}>
      <div className="edit-form__header">
        <h2>Edit item</h2>
        <button
          type="button"
          className="btn btn-icon"
          onClick={onEditClose}
          aria-label="Close item editor"
        >
          <FontAwesomeIcon icon={faX} />
        </button>
      </div>

      <label>
        Title
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </label>

      <label>
        Link or location
        <input
          type="text"
          inputMode="url"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="https://"
        />
      </label>

      <fieldset>
        <legend>Category</legend>
        <div className="edit-form__pills">
          {Object.entries(CATEGORIES).map(([key, { name, color }]) => (
            <button
              key={key}
              type="button"
              className={`edit-form__pill ${category === key ? "active" : ""}`}
              style={{ background: color }}
              aria-pressed={category === key}
              onClick={() => setCategory(key)}
            >
              {name}
            </button>
          ))}
        </div>
      </fieldset>

      <label>
        Session
        <select
          value={sessionId}
          onChange={(e) => handleSessionChange(e.target.value)}
        >
          {inbox && <option value={inbox.id}>Unassigned</option>}
          {realSessions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title} ({s.allocated_date ?? "no date"})
            </option>
          ))}
        </select>
      </label>

      {!isUnassigned && (
        <div className="edit-form__columns">
          {targetSession.allocated_date && (
            <label>
              Day
              <input
                type="date"
                value={date}
                min={targetSession.allocated_date}
                max={targetSession.end_date || targetSession.allocated_date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
          )}
          <label>
            Time
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </label>
        </div>
      )}

      <label className="edit-form__check">
        <input
          type="checkbox"
          checked={completed}
          onChange={(e) => setCompleted(e.target.checked)}
        />
        Done
      </label>

      {error && (
        <p className="edit-form__error" role="alert">
          {error}
        </p>
      )}

      <div className="edit-form__footer">
        <button
          type="button"
          className="btn-subtle edit-form__delete"
          onClick={handleDelete}
          disabled={saving}
        >
          Delete
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={saving || !title.trim()}
        >
          Save
        </button>
      </div>
    </form>
  );
}
