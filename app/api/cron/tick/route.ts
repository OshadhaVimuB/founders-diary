import { timingSafeEqual } from "node:crypto";
import { adminDb, route } from "@/lib/backend/server";
import { stepMeeting } from "@/lib/server/meeting/engine";

// No tab has driven these for a while: the scheduler finishes them
const IDLE_MS = 45_000;
const TICK_BUDGET_MS = 45_000;

const authorised = (req: Request) => {
  const want = process.env.CRON_SECRET ?? "";
  const got = req.headers.get("x-cron-secret") ?? "";
  return want.length >= 16 && got.length === want.length && timingSafeEqual(Buffer.from(got), Buffer.from(want));
};

// Called every minute by EventBridge Scheduler
export const POST = route(async (req: Request) => {
  if (!authorised(req)) return Response.json({ error: "Unauthorised" }, { status: 401 });
  const t0 = Date.now();
  const { data, error } = await adminDb()
    .from("meetings")
    .select("id")
    .not("stage", "in", "(done,failed)")
    .or(`last_step_at.is.null,last_step_at.lt."${new Date(t0 - IDLE_MS).toISOString()}"`)
    .order("last_step_at", { ascending: true, nullsFirst: true })
    .limit(10);
  if (error) throw new Error(error.message);
  let steps = 0;
  for (const m of data ?? []) {
    // Keep stepping one meeting while time allows; waits end the loop
    for (;;) {
      if (Date.now() - t0 > TICK_BUDGET_MS - 25_000) break;
      const r = await stepMeeting(m.id, { paced: false });
      steps += 1;
      if (r.status !== "running") break;
    }
  }
  return Response.json({ meetings: data?.length ?? 0, steps });
});
