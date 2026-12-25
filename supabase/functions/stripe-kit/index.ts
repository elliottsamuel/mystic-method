// Stripe → Kit and the library: when someone buys through a known payment link, add them to Kit with that product’s tag,
// and record a grant for their email so the product opens for them in Mystic Meadow (public.pending_grants, claimed on sign-in).
// Stripe calls this after every completed checkout (webhook: checkout.session.completed).
// Needs two secrets (Supabase → Edge Functions → Secrets):
//   STRIPE_WEBHOOK_SECRET  the endpoint’s signing secret, so only Stripe can call this
//   KIT_API_KEY            a Kit v4 API key
// Deployed with verify_jwt off: Stripe can’t send a Supabase token, the signature check guards it instead.

const TAGS: Record<string, number> = {
  plink_1UooulEXm8HEVWG3zr4IJAn7: 27683901,   // Mystic Method pre-order, old $50 link
  plink_1UpK48EXm8HEVWG3O3xO2Y7p: 27683901,   // Mystic Method pre-order ($500, $5 with FOUNDERS)
  plink_1UpUYVEXm8HEVWG3IaYFsac6: 27712311,   // Cosmic Creativity ($25,000)
  plink_1Uqhr4EXm8HEVWG3wN7QA715: 27858345,   // A year with Mystica (beta), $500
};
// Cosmic Creativity is left out on purpose: Mystic grants it by hand (Admin → People), whether bought or given
const PRODUCT: Record<string, string> = {
  plink_1UooulEXm8HEVWG3zr4IJAn7: "mystic-method",
  plink_1UpK48EXm8HEVWG3O3xO2Y7p: "mystic-method",
};
// the grant goes in with the service role key, which Supabase gives every function
async function grant(email: string, product: string) {
  const r = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/pending_grants`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""}`, Prefer: "resolution=ignore-duplicates" },
    body: JSON.stringify({ email: email.toLowerCase(), product, source: "stripe" }),
  });
  if (!r.ok) throw new Error(`grant: ${r.status} ${await r.text()}`);
}

const enc = new TextEncoder();
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");

async function verified(body: string, header: string, secret: string) {
  const parts = Object.fromEntries(header.split(",").map(kv => kv.split("=") as [string, string]));
  const t = Number(parts.t), sigs = header.split(",").filter(kv => kv.startsWith("v1=")).map(kv => kv.slice(3));
  if (!t || !sigs.length || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const want = hex(await crypto.subtle.sign("HMAC", key, enc.encode(`${t}.${body}`)));
  return sigs.some(s => s.length === want.length && [...s].reduce((d, c, i) => d | (c.charCodeAt(0) ^ want.charCodeAt(i)), 0) === 0);
}

async function kit(path: string, payload: unknown) {
  const r = await fetch(`https://api.kit.com/v4${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", "X-Kit-Api-Key": Deno.env.get("KIT_API_KEY") ?? "" },
    body: JSON.stringify(payload),
  });
  if (!r.ok) throw new Error(`Kit ${path}: ${r.status} ${await r.text()}`);
}

Deno.serve(async req => {
  if (req.method !== "POST") return new Response("ok");
  const body = await req.text();
  if (!(await verified(body, req.headers.get("stripe-signature") ?? "", Deno.env.get("STRIPE_WEBHOOK_SECRET") ?? "")))
    return new Response("bad signature", { status: 400 });
  const event = JSON.parse(body);
  if (event.type !== "checkout.session.completed") return new Response("ignored");
  const s = event.data.object, tag = TAGS[s.payment_link], email = s.customer_details?.email;
  /* 25 minutes with Mystica ($5 each, they choose how many): record how many they bought, so Mystica can give them all their minutes (by checkout session, no personal details) */
  if (s.payment_link === "plink_1UqgkNEXm8HEVWG3gNdJCD3K" || s.payment_link === "plink_1Uqhr4EXm8HEVWG3wN7QA715") {
    const year = s.payment_link === "plink_1Uqhr4EXm8HEVWG3wN7QA715", q = year ? 1 : Math.max(1, Math.round((s.amount_subtotal ?? 500) / 500));
    const r = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/mystica_purchases`, { method: "POST",
      headers: { "Content-Type": "application/json", apikey: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""}`, Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify({ sid: s.id, quantity: q, amount: s.amount_total }) });
    if (!r.ok) { console.error(await r.text()); return new Response("failed", { status: 500 }); }
    if (!year) return new Response("recorded");   // the year goes on to Kit below, tagged “Mystica year (beta) bought”
  }
  if (!tag || !email) return new Response("not ours");
  const first = (s.customer_details?.name || "").trim().split(/\s+/)[0] || undefined;
  try {
    await kit("/subscribers", { email_address: email, first_name: first });
    await kit(`/tags/${tag}/subscribers`, { email_address: email });
    if (PRODUCT[s.payment_link]) await grant(email, PRODUCT[s.payment_link]);
  } catch (e) {
    console.error(e);
    return new Response("failed", { status: 500 });   // Stripe retries for up to 3 days
  }
  return new Response("tagged");
});
