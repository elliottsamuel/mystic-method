// Mystica (voice guide, beta): hands a signed-in person a short-lived Hume EVI pass, and keeps count of their minutes.
// POST { action: "start" }               -> { access_token, config_id, call_id, seconds_left }  (or 402 when their minutes are used up)
// POST { action: "end", call_id, seconds } -> { seconds_left }
// Secrets (Supabase -> Edge Functions -> Secrets): HUME_API_KEY, HUME_SECRET_KEY, HUME_CONFIG_ID.
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.
import { createClient } from "npm:@supabase/supabase-js@2";

const FREE_SECONDS = 5 * 60;          // everyone: 5 minutes in all
const FOUNDING_SECONDS = 120 * 60;    // founding members: per month (fair-use cap, to be confirmed)

const ORIGINS = [/^https:\/\/app\.mysticmethod\.com$/, /^https?:\/\/localhost(:\d+)?$/, /^https?:\/\/127\.0\.0\.1(:\d+)?$/];
const cors = (origin: string) => ({
  "Access-Control-Allow-Origin": ORIGINS.some(r => r.test(origin)) ? origin : "https://app.mysticmethod.com",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
});
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

async function humeToken() {
  const basic = btoa(`${Deno.env.get("HUME_API_KEY")}:${Deno.env.get("HUME_SECRET_KEY")}`);
  const r = await fetch("https://api.hume.ai/oauth2-cc/token", {
    method: "POST", headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
  });
  if (!r.ok) throw new Error("hume token " + r.status);
  return (await r.json()).access_token as string;
}

async function usage(uid: string) {
  let { data } = await admin.from("voice_usage").select("*").eq("user_id", uid).maybeSingle();
  if (!data) { ({ data } = await admin.from("voice_usage").insert({ user_id: uid }).select().single()); }
  // founding minutes start fresh each month
  if (data.plan === "founding" && new Date(data.period_start).getMonth() !== new Date().getMonth()) {
    ({ data } = await admin.from("voice_usage").update({ seconds_used: 0, period_start: new Date().toISOString().slice(0, 10) }).eq("user_id", uid).select().single());
  }
  const cap = data.plan === "founding" ? FOUNDING_SECONDS : FREE_SECONDS;
  return { row: data, left: Math.max(0, cap - data.seconds_used), plan: data.plan };
}

Deno.serve(async req => {
  const headers = { ...cors(req.headers.get("origin") || ""), "Content-Type": "application/json" };
  const out = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return out({ error: "POST only" }, 405);

  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: { user } } = await admin.auth.getUser(jwt);
  if (!user) return out({ error: "Sign in to talk with Mystica." }, 401);

  const body = await req.json().catch(() => ({}));
  if (body.action === "start") {
    const u = await usage(user.id);
    if (u.left < 5) return out({ error: "minutes_used", plan: u.plan, seconds_left: 0 }, 402);
    const { data: call } = await admin.from("voice_calls").insert({ user_id: user.id }).select("id").single();
    return out({ access_token: await humeToken(), config_id: Deno.env.get("HUME_CONFIG_ID"), call_id: call!.id, seconds_left: u.left, plan: u.plan });
  }
  if (body.action === "end") {
    const { data: call } = await admin.from("voice_calls").select("*").eq("id", body.call_id).eq("user_id", user.id).maybeSingle();
    if (!call || call.ended_at) return out({ error: "unknown call" }, 400);
    // count what they report, but never more than the wall-clock time since the pass was handed out
    const wall = Math.ceil((Date.now() - new Date(call.started_at).getTime()) / 1000);
    const secs = Math.max(0, Math.min(wall, Math.ceil(Number(body.seconds) || wall)));
    await admin.from("voice_calls").update({ ended_at: new Date().toISOString(), seconds: secs }).eq("id", call.id);
    const u = await usage(user.id);
    await admin.from("voice_usage").update({ seconds_used: u.row.seconds_used + secs, updated_at: new Date().toISOString() }).eq("user_id", user.id);
    return out({ seconds_left: Math.max(0, u.left - secs) });
  }
  return out({ error: "unknown action" }, 400);
});
