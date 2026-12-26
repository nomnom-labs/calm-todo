export const CATEGORIES = {
  general: { name: "General", color: "var(--accent-gray)" },
  "food-drink": { name: "Consume", color: "var(--accent-yellow)" },
  entertainment: { name: "Watch", color: "var(--accent-blue)" },
  shopping: { name: "Buy", color: "var(--accent-orange)" },
};

export function getCategory(item) {
  return CATEGORIES[item.category] ?? CATEGORIES.general;
}

// Times are stored as plain local times, so they need no timezone conversion
export function formatTime(eventTime) {
  return eventTime ? eventTime.slice(0, 5) : "";
}

export function isMultiDay(session) {
  return Boolean(
    session.allocated_date &&
    session.end_date &&
    session.end_date > session.allocated_date,
  );
}

// The day an item belongs to. Items whose own date is missing, or was left
// behind when the session moved, fall back to the session's first day.
export function getItemDate(item, session) {
  const start = session.allocated_date;
  if (!start) return null;

  const end = session.end_date || start;
  const date = item.event_date;
  return date && date >= start && date <= end ? date : start;
}

// By day, then time, with untimed items last
export function sortItems(session) {
  const key = (item) =>
    `${getItemDate(item, session) ?? ""} ${item.event_time ?? "99"}`;

  return [...(session.session_events ?? [])].sort((a, b) =>
    key(a).localeCompare(key(b)),
  );
}

export function isUrl(text) {
  return /^https?:\/\//i.test(text ?? "");
}

export function getLinkLabel(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "Link";
  }
}
