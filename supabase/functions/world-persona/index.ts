// Admin · My world: turn one filtered group of people into one persona: a name, a face from the avatar maker, a picture of them
// at a high level, and A (who), B (what), C (where). Admins only. The browser sends a summary of the group (counts, email
// habits, and what the call people shared; no names or emails), and the persona is kept in world_personas, so each view
// costs one reply once, until Mystic asks for a fresh one.
// POST { key: "calls+opens", label: "On calls · Opens most", summary: {...} } -> { persona }
// Needs ANTHROPIC_API_KEY (Supabase -> Edge Functions -> Secrets), like the Mystica functions. Deploy with verify_jwt off; it checks admin itself.
import Anthropic from "npm:@anthropic-ai/sdk";
import { createClient } from "npm:@supabase/supabase-js@2";

const MODEL = "claude-opus-5-6";
const ORIGINS = [/^https:\/\/app\.mysticmethod\.com$/, /^https?:\/\/localhost(:\d+)?$/, /^https?:\/\/127\.0\.0\.1(:\d+)?$/];
const cors = (origin: string) => ({
  "Access-Control-Allow-Origin": ORIGINS.some(r => r.test(origin)) ? origin : "https://app.mysticmethod.com",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin",
});
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const curly = (s: string) => s.replace(/(^|[\s(“—])'/g, "$1‘").replace(/'/g, "’").replace(/(^|[\s(‘—])"/g, "$1“").replace(/"/g, "”");

// the avatar maker’s choices (learn/avatar-kit.js): the persona’s face is built only from these
const FACE = {
  hair: ["variant04", "variant39", "variant24", "variant40", "variant26"], eyes: ["variant01", "variant04", "variant10", "variant15", "variant21"],
  eyebrows: ["variant01", "variant03", "variant05", "variant08", "variant12"], mouth: ["happy01", "happy05", "happy09", "happy13", "happy16"],
  extra: ["none", "glasses", "earrings", "freckles", "beard", "flowers"],
  skin: ["f5d6c0", "e0ac83", "b97a4f", "8d5524", "5a3420"], hairC: ["1f1512", "4a2c1c", "8a5a32", "d8b26e", "9e9e9e"], bg: ["ffb36b", "ff7fb6", "a795ff", "7fe0b4", "5cc8d8"],
};

const SYSTEM = `You help Mystic, a coach, understand the people in his world. Mystic believes peace starts within and ripples out through our circles: family and friends, then further, and if we stay true to our path, the whole planet. His work: the Mystic Method (SCALE: getting clear on where you are and where you want to go, and on the other person, then connecting and walking the path), the free 5-day course, Mystica (his AI guide in the app), and his paid program Market Like a Mystic (five weeks: find your Mystic Message and build your marketing on it), plus private work.

You get a summary of one group of his people (a filtered view of his list). Imagine the one person who stands for this group, and describe them so Mystic can feel who he is serving.

Rules:
- Ground everything in the summary. Where it only has email habits, say what those habits suggest and keep it modest; don’t invent jobs, ages, places or stories the data doesn’t point to.
- Write warmly and plainly, to Mystic (“they”, the persona). No hype, no exclamation marks, no emojis.
- Typographic apostrophes and quotes only (’ ‘ “ ”).
- Never use any real person’s name.
- name: a warm first name plus a short descriptive title, e.g. “Ruth, the quiet reader”.
- summary: 2–3 sentences, the persona at a high level.
- a_who: who they are (A). b_what: what they’re after, what they do and what’s in their way (B). c_where: where they are in their journey, and how near they are to Mystic’s paid work (C). Each 1–2 sentences.
- now_head: a headline (under 10 words) that sums up where they are right now (their A).
- next_head: a headline (under 10 words) for their B: their most ambitious, high-level goal, as far as everything known about them suggests (big, but true to them).
- steps: exactly 5 steps of inner transformation that take them from their A to that B, in order. Each step is its own small A to B: {"from": "who they are or how they feel before this step", "to": "who they become or how they feel after it"}, each under 12 words. Think of the shifts within them (beliefs, feelings, identity, courage, how they show up), not tasks or tactics; step 1 starts at their A, step 5 arrives at their B.
- now_marks: 2–5 short phrases copied EXACTLY, word for word, from your summary, a_who, b_what or c_where, that speak to where they are right now.
- next_marks: 2–5 short phrases copied EXACTLY from those same texts that speak to where they want to go (their B).
- face: pick from the allowed choices only, to suit the persona.

Reply with JSON only: {"name": "", "summary": "", "now_head": "", "next_head": "", "steps": [{"from": "", "to": ""}], "a_who": "", "b_what": "", "c_where": "", "now_marks": [""], "next_marks": [""], "face": {"hair": "", "eyes": "", "eyebrows": "", "mouth": "", "extra": "", "skin": "", "hairC": "", "bg": ""}}
Allowed face choices: ${JSON.stringify(FACE)}`;

Deno.serve(async req => {
  const headers = { ...cors(req.headers.get("origin") || ""), "Content-Type": "application/json" };
  const out = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return out({ error: "POST only" }, 405);
  if (!Deno.env.get("ANTHROPIC_API_KEY")) return out({ error: "not_ready" }, 503);

  // admins only
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: { user } } = jwt ? await admin.auth.getUser(jwt) : { data: { user: null } };
  if (!user) return out({ error: "sign in" }, 401);
  // ask the database as them, the same check every admin table uses (public.is_admin())
  const asThem = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: `Bearer ${jwt}` } } });
  const { data: isAdmin, error: aerr } = await asThem.rpc("is_admin");
  if (aerr) console.error(aerr);
  if (isAdmin !== true) return out({ error: "admins only" }, 403);

  const body = await req.json().catch(() => ({}));
  const key = String(body.key || "").slice(0, 200), label = String(body.label || "").slice(0, 200);
  const summary = JSON.stringify(body.summary || {}).slice(0, 40000);
  if (!key) return out({ error: "no key" }, 400);

  const client = new Anthropic();
  let msg;
  try {
    msg = await client.beta.messages.create({
      model: MODEL, max_tokens: 4000, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default",
      output_config: { effort: "low" }, system: SYSTEM,
      messages: [{ role: "user", content: `The view: ${label || "Everyone"}\n\nThe group:\n${summary}` }],
    } as never);
  } catch (e) { console.error(e); return out({ error: "Mystica couldn’t answer just now." }, 502); }
  if ((msg as { stop_reason?: string }).stop_reason === "refusal") return out({ error: "Mystica couldn’t write this one." }, 502);
  const text = ((msg as { content: { type: string; text?: string }[] }).content || []).filter(b => b.type === "text").map(b => b.text).join("");
  let p: Record<string, unknown>;
  try { p = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)); } catch { return out({ error: "Try again." }, 502); }
  for (const k of ["name", "summary", "now_head", "next_head", "a_who", "b_what", "c_where"]) p[k] = curly(String(p[k] || ""));
  p.steps = (Array.isArray(p.steps) ? p.steps : []).slice(0, 5).map((x: { from?: unknown; to?: unknown }) => ({ from: curly(String(x?.from || "")), to: curly(String(x?.to || "")) })).filter((x: { from: string; to: string }) => x.from && x.to);
  // keep only highlights that really appear in the text, so tapping A or B always marks something real
  const all = ["summary", "a_who", "b_what", "c_where"].map(k => p[k]).join(" \n ");
  for (const k of ["now_marks", "next_marks"]) p[k] = (Array.isArray(p[k]) ? p[k] : []).map(x => curly(String(x || "")).trim()).filter(x => x.length > 2 && all.includes(x)).slice(0, 6);
  const f = (p.face || {}) as Record<string, string>, face: Record<string, string> = {};
  for (const [k, list] of Object.entries(FACE)) face[k] = list.includes(f[k]) ? f[k] : list[0];
  p.face = face;
  const size = Number((body.summary || {}).people) || null;
  await admin.from("world_personas").upsert({ key, label, persona: p, size, made_at: new Date().toISOString() });
  return out({ persona: p, size });
});
