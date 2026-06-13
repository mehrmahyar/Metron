// Auth probe: exercises every /api route (1) unauthenticated and (2) as a
// second coach against coach A's resources, asserting 401/403/404. Run with
// the dev server up and the demo seed loaded:
//   npx tsx scripts/auth-probe.ts
// Exits non-zero on any failure.

const BASE = process.env.PROBE_BASE || "http://localhost:3000";

type Check = {
  label: string;
  method: string;
  path: string;
  body?: unknown;
  cookie?: string;
  expect: number[];
};

const results: { label: string; got: number; expect: number[]; pass: boolean }[] = [];

async function req(method: string, path: string, opts: { cookie?: string; body?: unknown } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    redirect: "manual",
    headers: {
      "Content-Type": "application/json",
      ...(opts.cookie ? { Cookie: opts.cookie } : {})
    },
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined
  });
  return res;
}

async function run(check: Check) {
  const res = await req(check.method, check.path, { cookie: check.cookie, body: check.body });
  const pass = check.expect.includes(res.status);
  results.push({ label: check.label, got: res.status, expect: check.expect, pass });
}

function cookieFrom(res: Response): string {
  const setCookie = res.headers.get("set-cookie") || "";
  const m = setCookie.match(/metron_session=[^;]+/);
  if (!m) throw new Error(`no session cookie in response (${res.status})`);
  return m[0];
}

async function signIn(email: string, password: string): Promise<string> {
  const res = await req("POST", "/api/auth/sign-in", { body: { email, password } });
  if (res.status !== 200) throw new Error(`sign-in ${email} failed: ${res.status}`);
  return cookieFrom(res);
}

async function main() {
  // ── Stage 1: unauthenticated — every protected route must 401 ──────────
  const unauth: Array<[string, string, unknown?]> = [
    ["GET", "/api/clients"],
    ["POST", "/api/clients", { name: "X" }],
    ["GET", "/api/clients/anything"],
    ["GET", "/api/clients/anything/notes"],
    ["POST", "/api/clients/anything/notes", { body: "x" }],
    ["GET", "/api/workout-logs?clientId=anything"],
    ["POST", "/api/workout-logs", { clientId: "anything", exerciseName: "X" }],
    ["POST", "/api/workout-logs/finish"],
    ["POST", "/api/checkins", { clientId: "anything", sleep: 3 }],
    ["GET", "/api/threads"],
    ["GET", "/api/threads/anything/messages"],
    ["POST", "/api/threads/anything/messages", { text: "x" }],
    ["GET", "/api/programs"],
    ["POST", "/api/programs", { name: "X" }],
    ["PATCH", "/api/programs/anything", { name: "X" }],
    ["DELETE", "/api/programs/anything"],
    ["POST", "/api/programs/anything/assign", { clientIds: ["x"] }],
    ["GET", "/api/exercises"],
    ["POST", "/api/exercises", { name: "X" }],
    ["GET", "/api/calendar"],
    ["POST", "/api/calendar", { day: 1, start: 60, duration: 60, title: "X" }],
    ["DELETE", "/api/calendar?id=anything"],
    ["GET", "/api/calendar/availability"],
    ["POST", "/api/calendar/availability", { blocks: [] }],
    ["GET", "/api/calendar/bookings"],
    ["POST", "/api/calendar/bookings/anything", { action: "APPROVE" }],
    ["GET", "/api/services"],
    ["POST", "/api/services", { name: "X", duration: 60 }],
    ["GET", "/api/services/anything"],
    ["PATCH", "/api/services/anything", { name: "X" }],
    ["DELETE", "/api/services/anything"],
    ["GET", "/api/priorities"],
    ["GET", "/api/disciplines"],
    ["GET", "/api/plans"],
    ["POST", "/api/plans", { name: "X" }],
    ["PATCH", "/api/plans/anything", { name: "X" }],
    ["DELETE", "/api/plans/anything"],
    ["POST", "/api/subscriptions", { clientId: "x", planId: "y" }],
    ["PATCH", "/api/subscriptions/anything", { action: "pause" }],
    ["DELETE", "/api/subscriptions/anything"],
    ["GET", "/api/exports/roster.csv"],
    ["GET", "/api/exports/checkins.csv"],
    ["GET", "/api/exports/workouts.csv"],
    ["GET", "/api/coach/export"],
    ["POST", "/api/coach/me", { name: "X" }],
    ["POST", "/api/coach/password", { currentPassword: "a", newPassword: "bbbbbbbb" }],
    ["POST", "/api/coach/delete"],
    ["GET", "/api/notifications"],
    ["POST", "/api/notifications", { key: "newCheckin", enabled: true }],
    ["POST", "/api/onboarding", { name: "X" }]
  ];
  for (const [method, path, body] of unauth) {
    await run({ label: `unauth ${method} ${path}`, method, path, body, expect: [401] });
  }

  // Public-by-design surface stays reachable (NOT 401):
  await run({ label: "public GET /api/auth/me (signed out)", method: "GET", path: "/api/auth/me", expect: [200] });
  await run({
    label: "public POST /api/bookings (validation, not auth, gates it)",
    method: "POST",
    path: "/api/bookings",
    body: {},
    expect: [400]
  });
  await run({
    label: "public POST /api/auth/sign-in (bad creds → 401, reachable)",
    method: "POST",
    path: "/api/auth/sign-in",
    body: { email: "nobody@example.com", password: "wrong-password" },
    expect: [401]
  });

  // ── Stage 2: coach A context — collect real resource ids ───────────────
  const coachA = await signIn("alex@metron.app", "demo1234");
  const clientsRes = await req("GET", "/api/clients", { cookie: coachA });
  if (clientsRes.status !== 200) throw new Error(`coach A GET /api/clients: ${clientsRes.status}`);
  const clients = (await clientsRes.json()) as Array<{ id: string }>;
  if (!clients.length) throw new Error("seed has no clients — run npm run db:seed");
  const clientA = clients[0].id;

  const programsRes = await req("GET", "/api/programs", { cookie: coachA });
  const programs = (await programsRes.json()) as Array<{ id: string; builtIn: boolean }>;
  const ownProgram = programs.find((p) => !p.builtIn);

  const threadsRes = await req("GET", "/api/threads", { cookie: coachA });
  const threads = (await threadsRes.json()) as Array<{ id: string }>;

  const servicesRes = await req("GET", "/api/services", { cookie: coachA });
  const services = (await servicesRes.json()) as Array<{ id: string }>;

  await run({
    label: "coach A GET own client (sanity)",
    method: "GET",
    path: `/api/clients/${clientA}`,
    cookie: coachA,
    expect: [200]
  });

  // ── Stage 3: coach B (fresh account) vs coach A's resources ────────────
  const email = `probe-${Date.now().toString(36)}@example.com`;
  const signUp = await req("POST", "/api/auth/sign-up", {
    body: { email, password: "probe-password-1", name: "Probe Coach" }
  });
  if (signUp.status !== 200) throw new Error(`sign-up coach B failed: ${signUp.status}`);
  const coachB = cookieFrom(signUp);

  const crossTenant: Check[] = [
    { label: "coach B GET A's client", method: "GET", path: `/api/clients/${clientA}`, cookie: coachB, expect: [403] },
    { label: "coach B GET A's client notes", method: "GET", path: `/api/clients/${clientA}/notes`, cookie: coachB, expect: [403] },
    { label: "coach B GET A's workout logs", method: "GET", path: `/api/workout-logs?clientId=${clientA}`, cookie: coachB, expect: [403] },
    { label: "coach B POST workout log for A's client", method: "POST", path: "/api/workout-logs", body: { clientId: clientA, exerciseName: "Probe" }, cookie: coachB, expect: [403] },
    { label: "coach B POST checkin for A's client", method: "POST", path: "/api/checkins", body: { clientId: clientA, sleep: 3, energy: 3, stress: 3, soreness: 3, mood: 3 }, cookie: coachB, expect: [403] },
    { label: "coach B exports exclude A (roster.csv reachable, own-scope)", method: "GET", path: "/api/exports/roster.csv", cookie: coachB, expect: [200] },
    { label: "coach B GET /api/clients returns only own roster", method: "GET", path: "/api/clients", cookie: coachB, expect: [200] }
  ];
  if (ownProgram) {
    crossTenant.push(
      { label: "coach B PATCH A's program", method: "PATCH", path: `/api/programs/${ownProgram.id}`, body: { name: "Hijack" }, cookie: coachB, expect: [403] },
      { label: "coach B assign A's program", method: "POST", path: `/api/programs/${ownProgram.id}/assign`, body: { clientIds: [clientA] }, cookie: coachB, expect: [404] }
    );
  }
  if (threads.length) {
    crossTenant.push(
      { label: "coach B GET A's thread messages", method: "GET", path: `/api/threads/${threads[0].id}/messages`, cookie: coachB, expect: [403] },
      { label: "coach B POST into A's thread", method: "POST", path: `/api/threads/${threads[0].id}/messages`, body: { text: "spoof" }, cookie: coachB, expect: [403] }
    );
  }
  if (services.length) {
    crossTenant.push({ label: "coach B PATCH A's service", method: "PATCH", path: `/api/services/${services[0].id}`, body: { name: "Hijack" }, cookie: coachB, expect: [404] });
  }
  for (const c of crossTenant) await run(c);

  // coach B's empty-roster sanity (must not see A's clients)
  const bClients = (await (await req("GET", "/api/clients", { cookie: coachB })).json()) as unknown[];
  results.push({
    label: "coach B roster is empty (no leakage)",
    got: bClients.length,
    expect: [0],
    pass: Array.isArray(bClients) && bClients.length === 0
  });

  // ── Stage 4: client (sarah) role limits ─────────────────────────────────
  const clientCookie = await signIn("sarah@metron.app", "demo1234");
  const me = (await (await req("GET", "/api/auth/me", { cookie: clientCookie })).json()) as {
    user: { clientId?: string };
  };
  const selfId = me.user?.clientId;
  const otherClient = clients.map((c) => c.id).find((id) => id !== selfId);

  const clientChecks: Check[] = [
    { label: "client GET /api/clients (roster)", method: "GET", path: "/api/clients", cookie: clientCookie, expect: [403] },
    { label: "client GET /api/services", method: "GET", path: "/api/services", cookie: clientCookie, expect: [403] },
    { label: "client GET /api/calendar/availability", method: "GET", path: "/api/calendar/availability", cookie: clientCookie, expect: [403] },
    { label: "client GET own logs", method: "GET", path: "/api/workout-logs", cookie: clientCookie, expect: [200] }
  ];
  if (selfId) {
    clientChecks.push({ label: "client GET self", method: "GET", path: `/api/clients/${selfId}`, cookie: clientCookie, expect: [200] });
  }
  if (otherClient) {
    clientChecks.push(
      { label: "client GET another client", method: "GET", path: `/api/clients/${otherClient}`, cookie: clientCookie, expect: [403] },
      { label: "client GET another client's logs", method: "GET", path: `/api/workout-logs?clientId=${otherClient}`, cookie: clientCookie, expect: [403] },
      { label: "client POST checkin for another client", method: "POST", path: "/api/checkins", body: { clientId: otherClient, sleep: 3 }, cookie: clientCookie, expect: [403] }
    );
  }
  for (const c of clientChecks) await run(c);

  // ── Report ──────────────────────────────────────────────────────────────
  const failed = results.filter((r) => !r.pass);
  for (const r of results) {
    console.log(`${r.pass ? "PASS" : "FAIL"}  [${r.got}] expected ${r.expect.join("/")}  ${r.label}`);
  }
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  if (failed.length) {
    console.error(`\n${failed.length} FAILURES`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("probe aborted:", err);
  process.exit(1);
});
