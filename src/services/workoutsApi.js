import { SUPABASE_ANON_KEY, WORKOUTS_ENDPOINT } from "../config/supabase";

const headers = {
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  "Content-Type": "application/json",
  Prefer: "return=representation",
};

const parseErrorMessage = async (response, fallback) => {
  try {
    const data = await response.json();
    return data?.message || data?.error || fallback;
  } catch {
    return fallback;
  }
};

export async function fetchWorkouts() {
  const response = await fetch(`${WORKOUTS_ENDPOINT}?order=date.desc,id.desc`, {
    method: "GET",
    headers: {
      ...headers,
      "Cache-Control": "no-cache",
    },
  });

  if (!response.ok) {
    throw new Error(
      await parseErrorMessage(
        response,
        `Failed to load workouts (${response.status})`,
      ),
    );
  }

  return response.json();
}

export async function createWorkout(workoutData) {
  const response = await fetch(WORKOUTS_ENDPOINT, {
    method: "POST",
    headers,
    body: JSON.stringify(workoutData),
  });

  if (!response.ok) {
    throw new Error(
      await parseErrorMessage(
        response,
        `Failed to create workout (${response.status})`,
      ),
    );
  }

  const created = await response.json();
  return Array.isArray(created) ? created[0] : created;
}

export async function updateWorkout(id, workoutData) {
  const response = await fetch(`${WORKOUTS_ENDPOINT}?id=eq.${id}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify(workoutData),
  });

  if (!response.ok) {
    throw new Error(
      await parseErrorMessage(
        response,
        `Failed to update workout (${response.status})`,
      ),
    );
  }

  const updated = await response.json();
  return Array.isArray(updated) ? updated[0] : updated;
}

export async function deleteWorkout(id) {
  const response = await fetch(`${WORKOUTS_ENDPOINT}?id=eq.${id}`, {
    method: "DELETE",
    headers,
  });

  if (!response.ok) {
    throw new Error(
      await parseErrorMessage(
        response,
        `Failed to delete workout (${response.status})`,
      ),
    );
  }
}
