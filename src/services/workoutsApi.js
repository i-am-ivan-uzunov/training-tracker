import { SUPABASE_ANON_KEY, WORKOUTS_ENDPOINT } from "../config/supabase";

const buildHeaders = (accessToken, extraHeaders = {}) => ({
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${accessToken || SUPABASE_ANON_KEY}`,
  "Content-Type": "application/json",
  Prefer: "return=representation",
  ...extraHeaders,
});

const parseErrorMessage = async (response, fallback) => {
  try {
    const data = await response.json();
    return data?.message || data?.error || fallback;
  } catch {
    return fallback;
  }
};

export async function fetchWorkouts(userId, accessToken) {
  if (!userId) {
    return [];
  }

  const encodedUserId = encodeURIComponent(userId);
  const response = await fetch(
    `${WORKOUTS_ENDPOINT}?user_id=eq.${encodedUserId}&order=date.desc,id.desc`,
    {
      method: "GET",
      headers: buildHeaders(accessToken, { "Cache-Control": "no-cache" }),
    },
  );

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

export async function createWorkout(workoutData, userId, accessToken) {
  if (!userId) {
    throw new Error("Missing authenticated user ID.");
  }

  const payload = {
    ...workoutData,
    user_id: userId,
  };

  const response = await fetch(WORKOUTS_ENDPOINT, {
    method: "POST",
    headers: buildHeaders(accessToken),
    body: JSON.stringify(payload),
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

export async function updateWorkout(id, workoutData, userId, accessToken) {
  const userFilter = userId ? `&user_id=eq.${encodeURIComponent(userId)}` : "";
  const response = await fetch(
    `${WORKOUTS_ENDPOINT}?id=eq.${encodeURIComponent(id)}${userFilter}`,
    {
      method: "PATCH",
      headers: buildHeaders(accessToken),
      body: JSON.stringify(workoutData),
    },
  );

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

export async function deleteWorkout(id, userId, accessToken) {
  const userFilter = userId ? `&user_id=eq.${encodeURIComponent(userId)}` : "";
  const response = await fetch(
    `${WORKOUTS_ENDPOINT}?id=eq.${encodeURIComponent(id)}${userFilter}`,
    {
      method: "DELETE",
      headers: buildHeaders(accessToken),
    },
  );

  if (!response.ok) {
    throw new Error(
      await parseErrorMessage(
        response,
        `Failed to delete workout (${response.status})`,
      ),
    );
  }
}
