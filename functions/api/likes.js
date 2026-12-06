export async function onRequestPost({ request }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request", message: "Send a valid JSON body." }, { status: 400 });
  }

  const uid = String(body?.uid ?? "").trim();
  const server = String(body?.server ?? "").trim().toUpperCase();
  if (!/^\d{5,24}$/.test(uid) || !/^[A-Z]{2,8}$/.test(server)) {
    return Response.json({ error: "Invalid player details", message: "Check the UID and server selection." }, { status: 400 });
  }

  // Deliberately fail closed until an authorized provider is configured.
  // Never accept game passwords, guest credentials, session cookies, or player tokens.
  return Response.json({
    error: "Likes provider not configured",
    message: "The project backend is running, but no authorized likes provider is connected. No likes were added."
  }, { status: 503 });
}