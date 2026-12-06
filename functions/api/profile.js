const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };

function reply(payload, status = 200) {
  return new Response(JSON.stringify(payload), { status, headers: JSON_HEADERS });
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const uid = (url.searchParams.get("uid") || "").trim();
  const region = (url.searchParams.get("region") || "").trim().toLowerCase();

  if (!/^\d{5,15}$/.test(uid)) {
    return reply({ error: "Invalid UID", message: "Enter a numeric player UID between 5 and 15 digits." }, 400);
  }
  if (!["sg", "ind", "br"].includes(region)) {
    return reply({ error: "Invalid region", message: "Choose SG, India, or Brazil region." }, 400);
  }

  const apiKey = env.FFC_API_KEY;
  if (!apiKey) {
    return reply({
      error: "Profile service not configured",
      message: "The website backend is online, but its profile API key has not been added to Cloudflare Pages yet. Add FFC_API_KEY as a Pages secret, then retry."
    }, 503);
  }

  const upstreamUrl = new URL("https://developers.freefirecommunity.com/api/v1/info");
  upstreamUrl.searchParams.set("uid", uid);
  upstreamUrl.searchParams.set("region", region);

  let upstream;
  try {
    upstream = await fetch(upstreamUrl.toString(), {
      method: "GET",
      headers: {
        "x-api-key": apiKey,
        "User-Agent": "FFProfilePortal/1.0 (+https://github.com/arunt0697-max/ff-likes-website)",
        "Accept": "application/json"
      },
      signal: AbortSignal.timeout(10000)
    });
  } catch {
    return reply({ error: "Profile service unreachable", message: "The profile provider could not be reached. Please try again shortly." }, 502);
  }

  let data;
  try {
    data = await upstream.json();
  } catch {
    return reply({ error: "Invalid provider response", message: "The profile provider returned an unreadable response." }, 502);
  }

  if (!upstream.ok) {
    const code = typeof data?.code === "string" ? data.code : "PROVIDER_" + upstream.status;
    if (upstream.status === 404) return reply({ error: "Player not found", message: "No profile was found for that UID and region.", code }, 404);
    if (upstream.status === 401 || upstream.status === 403) return reply({ error: "Provider authentication failed", message: "The server-side API key was rejected or the provider blocked the request. Check the Cloudflare secret and provider account.", code }, 502);
    if (upstream.status === 429) return reply({ error: "Provider rate limit reached", message: "Too many lookups have been made. Wait a little and try again.", code }, 429);
    if (upstream.status >= 500) return reply({ error: "Provider temporarily unavailable", message: "The profile provider is having a temporary problem. Try again later.", code }, 502);
    return reply({ error: "Profile lookup failed", message: "The provider rejected this lookup. Check the UID and region.", code }, 502);
  }

  const basic = data?.basicInfo;
  if (!basic || String(basic.accountId || "") !== uid) {
    return reply({ error: "Profile not found", message: "The provider did not return a matching player profile." }, 404);
  }

  return reply({
    uid,
    region,
    nickname: typeof basic.nickname === "string" ? basic.nickname : null,
    level: Number.isFinite(basic.level) ? basic.level : null,
    likes: Number.isFinite(basic.liked) ? basic.liked : null,
    rank: Number.isFinite(basic.rank) ? basic.rank : null,
    maxRank: Number.isFinite(basic.maxRank) ? basic.maxRank : null,
    csRank: Number.isFinite(basic.csRank) ? basic.csRank : null,
    guildName: typeof data?.clanBasicInfo?.clanName === "string" ? data.clanBasicInfo.clanName : null,
    guildLevel: Number.isFinite(data?.clanBasicInfo?.clanLevel) ? data.clanBasicInfo.clanLevel : null
  });
}
