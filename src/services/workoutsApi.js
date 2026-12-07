import { SUPABASE_ANON_KEY, WORKOUTS_ENDPOINT } from "../config/supabase";

const getHeaders = (extra = {}) => ({
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  "Content-Type": "application/json",
  ...extra,
});

const parseError = async (response) => {
  try {
    const data = await response.json();
    return (
      data?.message || data?.error || `Request failed (${response.status})`
    );
  } catch {
    return `Request failed (${response.status})`;
  }
};

export const fetchWorkouts = async () => {
  const response = await fetch(`${WORKOUTS_ENDPOINT}?order=created_at.desc`, {
    method: "GET",
    headers: getHeaders(),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json();
};

export const createWorkout = async (workoutData) => {
  const response = await fetch(WORKOUTS_ENDPOINT, {
    method: "POST",
    headers: getHeaders({ Prefer: "return=representation" }),
    body: JSON.stringify(workoutData),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  const rows = await response.json();
  return Array.isArray(rows) ? rows[0] : rows;
};

export const updateWorkout = async (id, updates) => {
  const response = await fetch(
    `${WORKOUTS_ENDPOINT}?id=eq.${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: getHeaders({ Prefer: "return=representation" }),
      body: JSON.stringify(updates),
    },
  );

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  const rows = await response.json();
  return Array.isArray(rows) ? rows[0] : rows;
};

export const deleteWorkout = async (id) => {
  const response = await fetch(
    `${WORKOUTS_ENDPOINT}?id=eq.${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers: getHeaders({ Prefer: "return=minimal" }),
    },
  );

  if (!response.ok) {
    throw new Error(await parseError(response));
  }
};
