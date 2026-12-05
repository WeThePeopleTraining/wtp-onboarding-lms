// Account actions for the We The People LMS: create an account, and reset a password with an admin-issued code.
// Runs with the service role, so it is the only place that can create sign-ins and change the catalog for a newcomer.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const now = () => new Date().toISOString().slice(0, 19);
const rid = (p: string) => p + crypto.randomUUID().replace(/-/g, "").slice(0, 10);

async function catalog() {
  const { data, error } = await sb.from("kv").select("data").eq("path", "lms/catalog").maybeSingle();
  if (error || !data) throw new Error("The site isn't set up yet.");
  return data.data;
}
async function save(cat: any, logItems: any[], mailItems: any[]) {
  const { error } = await sb.from("kv").upsert({ path: "lms/catalog", data: cat, updated_at: new Date().toISOString() });
  if (error) throw error;
  for (const [path, items] of [["lms/adminlog", logItems], ["lms/outbox", mailItems]] as const) {
    if (!items.length) continue;
    const { data } = await sb.from("kv").select("data").eq("path", path).maybeSingle();
    const all = [...items, ...((data?.data?.items) || [])].slice(0, 300);
    await sb.from("kv").upsert({ path, data: { items: all } });
  }
}
async function findAuthUser(email: string) {
  for (let page = 1; page < 50; page++) {
    const { data } = await sb.auth.admin.listUsers({ page, perPage: 200 });
    const hit = data?.users.find((u) => (u.email || "").toLowerCase() === email);
    if (hit || !data || data.users.length < 200) return hit || null;
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const b = await req.json();
    if (b.action === "bootstrap") {
      // One-time setup: load the starter catalog from the site's repository, only if nothing is saved yet
      const { data: have } = await sb.from("kv").select("path").eq("path", "lms/catalog").maybeSingle();
      if (have) return json({ error: "Already set up." }, 400);
      const r = await fetch("https://raw.githubusercontent.com/ebluckymatt/wtp-onboarding-lms/main/seed.json");
      if (!r.ok) return json({ error: "Seed file not found." }, 500);
      const cat = await r.json();
      const { error } = await sb.from("kv").insert([{ path: "lms/catalog", data: cat }, { path: "lms/outbox", data: { items: [] } }, { path: "lms/adminlog", data: { items: [] } }]);
      if (error) return json({ error: error.message }, 500);
      return json({ ok: true });
    }
    const email = String(b.email || "").trim().toLowerCase(), pw = String(b.password || ""), code = String(b.code || "").trim().toUpperCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) return json({ error: "Enter a valid email address." }, 400);
    if (pw.length < 8) return json({ error: "Use at least 8 characters for your password." }, 400);
    const cat = await catalog(), st = cat.settings || {}, users: any[] = cat.users || [];

    if (b.action === "reset") {
      const x = users.find((u) => (u.email || "").toLowerCase() === email && u.acct);
      if (!x || !x.resetCode || x.resetCode.toUpperCase() !== code) return json({ error: "That reset code isn't right for this email. Ask your admin for a new one." }, 400);
      const { error } = await sb.auth.admin.updateUserById(x.acct, { password: pw });
      if (error) return json({ error: "The password couldn't be changed. Try again." }, 500);
      x.resetCode = "";
      await save(cat, [{ t: now(), by: x.id, what: x.name + " reset their password" }], []);
      return json({ ok: true });
    }

    if (b.action === "signup") {
      const name = String(b.name || "").trim().replace(/\s+/g, " ").slice(0, 120);
      if (!name) return json({ error: "Enter your full name." }, 400);
      if (users.some((u) => (u.email || "").toLowerCase() === email && u.acct)) return json({ error: "An account already exists for this email. Sign in instead, or choose Forgot password." }, 400);
      let x = code ? users.find((u) => u.invite && u.invite.toUpperCase() === code && !u.acct) : null;
      if (code && !x) return json({ error: "That invite code isn't valid. Check your invite email." }, 400);
      if (x && !x.active) return json({ error: "This invite is for an inactive account. Contact your admin." }, 400);
      const preAdded = users.find((u) => (u.email || "").toLowerCase() === email && !u.acct);
      if (!x && preAdded) return json({ error: "Your admin already set up an account for this email. Enter the invite code from your invite email." }, 400);
      if (!x && st.signup === "invite") return json({ error: "New accounts need an invite code from your onboarding admin." }, 400);
      if (await findAuthUser(email)) return json({ error: "An account already exists for this email. Sign in instead, or choose Forgot password." }, 400);
      const { data: cu, error } = await sb.auth.admin.createUser({ email, password: pw, email_confirm: true, user_metadata: { name } });
      if (error || !cu.user) return json({ error: "The account couldn't be created. Try again." }, 500);
      const isNew = !x;
      if (!x) {
        x = { id: rid("u-"), name, email, role: "learner", cohort: st.signupCohort || "", team: [], active: true, pending: st.signup === "approval", created: now(), acct: "", invite: "", selfSignup: true };
        users.push(x); cat.users = users;
      }
      Object.assign(x, { name, email, acct: cu.user.id, invite: "", pwSet: true, linked: now() });
      const mails: any[] = [];
      if (isNew && x.pending) {
        const admins = users.filter((u) => u.role === "admin" && u.active);
        const ids = st.notify || [], list = admins.filter((a) => ids.includes(a.id));
        for (const a of (list.length ? list : admins)) mails.push({ id: rid("m"), at: now(), kind: "Account request", to: a.email, subject: x.name + " is waiting for approval", body: x.name + " (" + email + ") created an onboarding account. Approve it on the People page." });
      }
      await save(cat, [{ t: now(), by: x.id, what: x.name + (isNew ? " created an account" + (x.pending ? " (waiting for approval)" : "") : " set up their account") }], mails);
      return json({ ok: true, pending: !!x.pending, isNew });
    }
    return json({ error: "Unknown action." }, 400);
  } catch (e) {
    return json({ error: (e as Error).message || "Something went wrong." }, 500);
  }
});
