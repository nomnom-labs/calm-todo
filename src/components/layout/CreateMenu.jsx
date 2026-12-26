import { useRef, useState } from "react";
import { format } from "date-fns";

import { useSessionStore } from "../../features/sessions/sessionStore";
import { usePopup } from "./usePopup";
import "./CreateMenu.css";

const today = () => format(new Date(), "yyyy-MM-dd");

export default function CreateMenu() {
  const createItem = useSessionStore((s) => s.createItem);
  const createSession = useSessionStore((s) => s.createSession);
  const setActiveSession = useSessionStore((s) => s.setActiveSession);

  const { isOpen, setIsOpen, ref: menuRef } = usePopup();
  const [type, setType] = useState("item");
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [date, setDate] = useState(today);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const titleRef = useRef(null);

  const handleToggle = () => {
    setMessage(null);
    setIsOpen(!isOpen);
  };

  const handleTypeChange = (newType) => {
    setType(newType);
    setMessage(null);
    titleRef.current?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle || saving) return;

    setSaving(true);
    setMessage(null);

    try {
      if (type === "item") {
        await createItem({ title: trimmedTitle, location: link.trim() });
        // Stay open so several items can be added in a row
        setMessage({ text: `Added "${trimmedTitle}" to backlog` });
        titleRef.current?.focus();
      } else {
        const session = await createSession({
          title: trimmedTitle,
          // Without a date the session goes to the backlog
          allocated_date: date || null,
        });
        setActiveSession(session);
        setIsOpen(false);
        setDate(today());
      }
      setTitle("");
      setLink("");
    } catch (error) {
      console.error(`Failed to create ${type}:`, error);
      setMessage({ text: `Could not create ${type}. Try again.`, error: true });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="header-menu" ref={menuRef}>
      <button
        className="btn btn-accent"
        onClick={handleToggle}
        title="Create New..."
        aria-label="Create new"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        +
      </button>

      {isOpen && (
        <div className="header-popup" role="dialog" aria-label="Create new">
          <div className="create-popup__types">
            {["item", "session"].map((option) => (
              <button
                key={option}
                type="button"
                className={`create-popup__type ${type === option ? "active" : ""}`}
                aria-pressed={type === option}
                disabled={saving}
                onClick={() => handleTypeChange(option)}
              >
                {option === "item" ? "Item" : "Session"}
              </button>
            ))}
          </div>

          <form className="create-popup__form" onSubmit={handleSubmit}>
            <label>
              Title
              <input
                ref={titleRef}
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
                required
              />
            </label>

            {type === "item" ? (
              <label>
                Link (optional)
                <input
                  type="url"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="https://"
                />
              </label>
            ) : (
              <label>
                Date (leave empty for backlog)
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </label>
            )}

            <button
              className="btn btn-primary"
              type="submit"
              disabled={saving || !title.trim()}
            >
              {type === "item" ? "Add to backlog" : "Create session"}
            </button>

            <p
              className={`create-popup__message ${message?.error ? "error" : ""}`}
              role="status"
            >
              {message?.text}
            </p>
          </form>
        </div>
      )}
    </div>
  );
}
