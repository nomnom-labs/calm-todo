import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";

import { isMultiDay } from "./itemUtils";
import { deleteSession as deleteSessionService } from "./sessionService";
import { useSessionStore } from "./sessionStore";

const shift = (date, days) => format(addDays(parseISO(date), days), "yyyy-MM-dd");

// `dragging` is { type: "session" | "item", id, fromDate? }. `fromDate` is the
// day a session was picked up from, which matters when it spans several.
export function startDrag(e, dragging) {
  e.stopPropagation();
  e.dataTransfer.effectAllowed = "move";
  // Firefox only starts a drag that carries data
  e.dataTransfer.setData("text/plain", dragging.id);
  // Changing the page during dragstart makes Chrome cancel the drag
  setTimeout(() => useSessionStore.getState().setDragging(dragging));
}

export function endDrag() {
  // Deferred like the start, so a very short drag cannot end before it begins
  setTimeout(() => useSessionStore.getState().setDragging(null));
}

// `targetSessionId` is set when the drop landed on a session within the day
export async function dropOnDay(dragging, date, targetSessionId) {
  const { setError } = useSessionStore.getState();
  setError(null);
  try {
    if (dragging.type === "session") {
      await moveSession(dragging, date);
    } else {
      await moveItem(dragging.id, date, targetSessionId);
    }
  } catch (error) {
    console.error("Failed to move:", error);
    setError("Could not finish the move. Check the calendar and try again.");
  }
}

async function moveSession({ id, fromDate }, date) {
  const { sessions, updateSession, updateEvent } = useSessionStore.getState();
  const session = sessions.find((s) => s.id === id);
  if (!session) return;

  if (!session.allocated_date) {
    await updateSession(id, { allocated_date: date, end_date: null });
    return;
  }

  const days = differenceInCalendarDays(parseISO(date), parseISO(fromDate));
  if (days === 0) return;

  const { allocated_date: start, end_date: end } = session;
  await updateSession(id, {
    allocated_date: shift(start, days),
    end_date: end && shift(end, days),
  });

  // Keep each item on the same day of the trip
  if (isMultiDay(session)) {
    const datedItems = (session.session_events ?? []).filter(
      (item) => item.event_date >= start && item.event_date <= end,
    );
    await Promise.all(
      datedItems.map((item) =>
        updateEvent(item.id, { event_date: shift(item.event_date, days) }),
      ),
    );
  }
}

async function moveItem(id, date, targetSessionId) {
  const { sessions, createSession, deleteSession, updateEvent } =
    useSessionStore.getState();
  const current = sessions.find((s) =>
    s.session_events?.some((item) => item.id === id),
  );
  const item = current?.session_events.find((i) => i.id === id);
  if (!item) return;

  const start = current.allocated_date;
  const coversDate =
    start && date >= start && date <= (current.end_date || start);
  const sessionId = targetSessionId ?? (coversDate ? current.id : null);

  if (sessionId) {
    await updateEvent(id, { session_id: sessionId, event_date: date });
    return;
  }

  // Dropped on an empty part of the day: the item gets its own session
  const created = await createSession({
    title: item.title,
    allocated_date: date,
  });
  try {
    await updateEvent(id, { session_id: created.id, event_date: date });
  } catch (error) {
    // Do not leave an empty session behind
    await deleteSessionService(created.id);
    deleteSession(created.id);
    throw error;
  }
}
