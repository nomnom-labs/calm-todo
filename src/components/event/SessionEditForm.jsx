import { useState } from "react";

import { useSessionStore } from "../../features/sessions/sessionStore";
import "./EditForm.css";

export default function SessionEditForm({ session, onClose }) {
  const updateSession = useSessionStore((s) => s.updateSession);

  const [title, setTitle] = useState(session.title);
  const [startDate, setStartDate] = useState(session.allocated_date ?? "");
  const [endDate, setEndDate] = useState(session.end_date ?? "");
  const [notes, setNotes] = useState(session.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleStartChange = (newStart) => {
    setStartDate(newStart);
    if (!newStart || (endDate && endDate < newStart)) setEndDate("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSaving(true);
    setFailed(false);
    try {
      await updateSession(session.id, {
        title: title.trim(),
        allocated_date: startDate || null,
        end_date: endDate || null,
        notes: notes.trim(),
      });
      onClose();
    } catch (error) {
      console.error("Failed to update session:", error);
      setFailed(true);
      setSaving(false);
    }
  };

  return (
    <form className="edit-form" onSubmit={handleSubmit}>
      <h2>Edit session</h2>

      <label>
        Title
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </label>

      <div className="edit-form__columns">
        <label>
          Start date
          <input
            type="date"
            value={startDate}
            onChange={(e) => handleStartChange(e.target.value)}
          />
        </label>
        <label>
          End date (optional)
          <input
            type="date"
            value={endDate}
            min={startDate}
            onChange={(e) => setEndDate(e.target.value)}
            disabled={!startDate}
          />
        </label>
      </div>
      <p className="edit-form__hint">
        Clear the start date to move this session to the backlog.
      </p>

      <label>
        Notes
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </label>

      {failed && (
        <p className="edit-form__error" role="alert">
          Could not save. Try again.
        </p>
      )}

      <div className="edit-form__footer">
        <button type="button" className="btn" onClick={onClose}>
          Cancel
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
