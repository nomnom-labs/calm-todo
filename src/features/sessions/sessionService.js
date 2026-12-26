import { supabase } from "../../services/supabase";

// Undated session that holds the backlog of unassigned items
export const INBOX_TITLE = "Inbox (Unplanned)";

// Get sessions with their events

export async function getSessions() {
  const { data, error } = await supabase
    .from("todo_sessions")
    .select(
      `
            *,
            session_events (
                id,
                title,
                category,
                event_date,
                event_time,
                duration_mins,
                location,
                completed,
                sort_order
            )
        `,
    )
    .order("rank");

  if (error) {
    throw error;
  }

  return data;
}

export async function createSession(session) {
  const { data, error } = await supabase
    .from("todo_sessions")
    .insert(session)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

// Looks in the database rather than local state, so an inbox that has not been
// loaded yet is never duplicated
export async function getOrCreateInbox() {
  const { data, error } = await supabase
    .from("todo_sessions")
    .select("*, session_events (*)")
    .eq("title", INBOX_TITLE)
    .order("created_at")
    .limit(1);

  if (error) {
    throw error;
  }

  return (
    data[0] ??
    createSession({ title: INBOX_TITLE, rank: 9999, allocated_date: null })
  );
}

export async function createEvent(event) {
  const { data, error } = await supabase
    .from("session_events")
    .insert(event)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateSession(id, updates) {
  const { data, error } = await supabase
    .from("todo_sessions")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateEvent(id, updates) {
  const { data, error } = await supabase
    .from("session_events")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function deleteEvent(id) {
  const { error } = await supabase.from("session_events").delete().eq("id", id);

  if (error) {
    throw error;
  }
}

export async function deleteSession(id) {
  const { error } = await supabase.from("todo_sessions").delete().eq("id", id);

  if (error) {
    throw error;
  }
}