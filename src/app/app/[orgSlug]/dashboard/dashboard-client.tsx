"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Flame,
  Plus,
  Ticket,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

const fade = {
  hidden: { opacity: 0, y: 12 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.06 * i, ease: "easeOut" },
  }),
};

function fmtISODate(iso?: string | null) {
  if (!iso) return "-";
  return iso.slice(0, 10);
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

// 0..7 hari: makin dekat tanggal service => makin tinggi urgency
function dueUrgencyPercent(nextServiceDateISO: string | null) {
  if (!nextServiceDateISO) return 0;

  const due = new Date(nextServiceDateISO).getTime();
  if (Number.isNaN(due)) return 0;

  const now = Date.now();
  const daysLeft = (due - now) / (1000 * 60 * 60 * 24);

  if (daysLeft <= 0) return 100; // overdue
  if (daysLeft >= 7) return 0;

  const urgency = 1 - daysLeft / 7;
  return clamp(urgency * 100, 0, 100);
}

// Progress status ticket (visual signal)
function ticketStatusPercent(status: string) {
  const map: Record<string, number> = {
    OPEN: 20,
    ASSIGNED: 40,
    IN_PROGRESS: 60,
    RESOLVED: 85,
    CLOSED: 100,
  };
  return map[status] ?? 15;
}

function KpiMiniCard({
  title,
  value,
  hint,
  Icon,
}: {
  title: string;
  value: number;
  hint: string;
  Icon: any;
}) {
  return (
    <Card className="web3-card web3-card-interactive border-white/10 bg-background/40 backdrop-blur-md">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm text-muted-foreground">{title}</CardTitle>
          <Icon className="h-4 w-4 text-foreground/60" />
        </div>
      </CardHeader>

      <CardContent className="flex items-baseline justify-between">
        <div className="text-3xl font-semibold tracking-tight">{value}</div>
        <Badge variant="secondary" className="bg-white/5">
          {hint}
        </Badge>
      </CardContent>
    </Card>
  );
}

export default function DashboardClient(props: {
  orgName: string;
  orgSlug: string;
  openCount: number;
  inProgressCount: number;
  resolvedThisWeek: number;
  dueSoonAssets: Array<{
    id: string;
    name: string;
    location: string | null;
    nextServiceDateISO: string | null;
  }>;
  recentTickets: Array<{
    id: string;
    title: string;
    status: string;
    priority: string;
    updatedAtISO: string;
  }>;
}) {
  const { orgName, orgSlug } = props;
  const [panel, setPanel] = useState<"due" | "activity">("due");

  // Global-ish signals (Assets + Tickets).
  const dueStats = useMemo(() => {
    let overdueOrToday = 0;
    let dueIn3Days = 0;

    const now = Date.now();
    for (const a of props.dueSoonAssets) {
      if (!a.nextServiceDateISO) continue;
      const due = new Date(a.nextServiceDateISO).getTime();
      if (Number.isNaN(due)) continue;

      const daysLeft = (due - now) / (1000 * 60 * 60 * 24);

      if (daysLeft <= 0.999) overdueOrToday += 1;
      if (daysLeft <= 3.0) dueIn3Days += 1;
    }

    return {
      dueIn7Days: props.dueSoonAssets.length,
      overdueOrToday,
      dueIn3Days,
    };
  }, [props.dueSoonAssets]);

  const peakUrgency = useMemo(() => {
    let m = 0;
    for (const a of props.dueSoonAssets) {
      m = Math.max(m, dueUrgencyPercent(a.nextServiceDateISO));
    }
    return m;
  }, [props.dueSoonAssets]);

  const topDueAssets = useMemo(() => props.dueSoonAssets.slice(0, 3), [props.dueSoonAssets]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <motion.div
        variants={fade}
        initial="hidden"
        animate="show"
        custom={0}
        className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Dashboard{" "}
            <span className="bg-gradient-to-r from-indigo-300 via-cyan-200 to-fuchsia-300 bg-clip-text text-transparent">
              Command Center
            </span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Operational pulse for <span className="text-foreground">{orgName}</span>
          </p>
        </div>

        {/* Desktop actions */}
        <div className="hidden flex-col gap-2 sm:flex-row md:flex">
          <Button variant="outline" asChild className="web3-btn-outline">
            <Link href={`/app/${orgSlug}/assets`}>
              Assets <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild className="bg-white text-black hover:bg-white/90">
            <Link href={`/app/${orgSlug}/tickets/new`}>
              <Plus className="mr-2 h-4 w-4" />
              Create Ticket
            </Link>
          </Button>
        </div>
      </motion.div>

      {/* ✅ KPI Bento Layout */}
      <div className="grid gap-4 md:grid-cols-12">
        {/* HERO KPI: Assets Due */}
        <motion.div
          variants={fade}
          initial="hidden"
          animate="show"
          custom={1}
          className="md:col-span-5 md:row-span-2"
        >
          <Card className="web3-card web3-card-interactive relative h-full overflow-hidden border-white/10 bg-background/40 backdrop-blur-md">
            {/* soft glow */}
            <div className="pointer-events-none absolute -top-20 -right-24 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-white/5 blur-3xl" />

            <CardHeader className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-base">Assets Due (≤ 7d)</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Maintenance pressure & upcoming service
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-2">
                  <CalendarClock className="h-4 w-4 text-foreground/70" />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge className="web3-chip bg-white/5 border border-white/10">
                  Due: <span className="ml-1 text-foreground">{dueStats.dueIn7Days}</span>
                </Badge>
                <Badge className="web3-chip bg-white/5 border border-white/10">
                  ≤ 3d: <span className="ml-1 text-foreground">{dueStats.dueIn3Days}</span>
                </Badge>
                <Badge className="web3-chip bg-white/5 border border-white/10">
                  Overdue/Today:{" "}
                  <span className="ml-1 text-foreground">{dueStats.overdueOrToday}</span>
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex items-end justify-between">
                <div className="text-4xl font-semibold tracking-tight">{dueStats.dueIn7Days}</div>
                <Button variant="outline" asChild className="web3-btn-outline web3-ring">
                  <Link href={`/app/${orgSlug}/assets`}>View Assets</Link>
                </Button>
              </div>

              {/* Real aggregated urgency (NOT static) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Peak urgency</span>
                  <span className="text-foreground/80">{Math.round(peakUrgency)}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full bg-web3-gradient opacity-50"
                    initial={{ width: 0 }}
                    animate={{ width: `${peakUrgency}%` }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                  />
                </div>
              </div>

              <Separator className="bg-white/10" />

              <div className="space-y-2">
                <div className="text-xs font-mono uppercase tracking-[0.22em] text-muted-foreground">
                  Next up
                </div>

                {topDueAssets.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-muted-foreground">
                    No assets due in the next 7 days.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {topDueAssets.map((a) => {
                      const u = dueUrgencyPercent(a.nextServiceDateISO);
                      return (
                        <Link
                          key={a.id}
                          href={`/app/${orgSlug}/assets/${a.id}`}
                          className="group block rounded-2xl border border-white/10 bg-white/5 p-3 transition hover:bg-white/10"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="truncate text-sm font-medium">{a.name}</div>
                              <div className="mt-1 text-xs text-muted-foreground">
                                {a.location ?? "—"}
                              </div>
                            </div>
                            <Badge variant="secondary" className="bg-white/5">
                              {fmtISODate(a.nextServiceDateISO)}
                            </Badge>
                          </div>

                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                            <motion.div
                              className="h-full bg-web3-gradient opacity-40 group-hover:opacity-60"
                              initial={{ width: 0 }}
                              animate={{ width: `${u}%` }}
                              transition={{ duration: 0.4, ease: "easeOut" }}
                            />
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Row 1 right */}
        <motion.div
          variants={fade}
          initial="hidden"
          animate="show"
          custom={2}
          className="md:col-span-4"
        >
          <KpiMiniCard
            title="Open Tickets"
            value={props.openCount}
            hint="Needs triage"
            Icon={Ticket}
          />
        </motion.div>

        <motion.div
          variants={fade}
          initial="hidden"
          animate="show"
          custom={3}
          className="md:col-span-3"
        >
          <KpiMiniCard
            title="In Progress"
            value={props.inProgressCount}
            hint="Active work"
            Icon={Activity}
          />
        </motion.div>

        {/* Row 2 right */}
        <motion.div
          variants={fade}
          initial="hidden"
          animate="show"
          custom={4}
          className="md:col-span-4"
        >
          <KpiMiniCard
            title="Overdue / Today"
            value={dueStats.overdueOrToday}
            hint="Immediate attention"
            Icon={Flame}
          />
        </motion.div>

        <motion.div
          variants={fade}
          initial="hidden"
          animate="show"
          custom={5}
          className="md:col-span-3"
        >
          <KpiMiniCard
            title="Resolved (This Week)"
            value={props.resolvedThisWeek}
            hint="Throughput"
            Icon={CheckCircle2}
          />
        </motion.div>
      </div>

      {/* Mobile actions (below KPI) */}
      <div className="grid gap-2 sm:grid-cols-2 md:hidden">
        <Button variant="outline" asChild className="web3-btn-outline web3-ring">
          <Link href={`/app/${orgSlug}/assets`}>Assets</Link>
        </Button>
        <Button asChild className="bg-white text-black hover:bg-white/90">
          <Link href={`/app/${orgSlug}/tickets/new`}>
            <Plus className="mr-2 h-4 w-4" />
            Create Ticket
          </Link>
        </Button>
      </div>

      {/* Big panel (toggle Due / Activity) */}
      <motion.div variants={fade} initial="hidden" animate="show" custom={6}>
        <Card className="web3-card border-white/10 bg-background/40 backdrop-blur-md">
          <CardHeader className="space-y-3">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle className="text-base">
                  {panel === "due" ? "Due Soon (Next 7 Days)" : "Recent Ticket Activity"}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {panel === "due"
                    ? "Based on Asset.nextServiceDate (MVP approach)"
                    : "Latest updates across tickets"}
                </p>
              </div>

              {/* Segmented toggle */}
              <div className="relative grid w-full max-w-[320px] grid-cols-2 items-center rounded-2xl border border-white/10 bg-white/[0.03] p-1">
                <motion.div
                  className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-xl bg-white/10"
                  animate={{ x: panel === "activity" ? "100%" : "0%" }}
                  transition={{ type: "spring", stiffness: 280, damping: 28 }}
                />

                <button
                  type="button"
                  onClick={() => setPanel("due")}
                  className={cn(
                    "relative z-10 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors",
                    panel === "due" ? "text-white" : "text-muted-foreground hover:text-white"
                  )}
                >
                  <CalendarClock className="h-4 w-4" />
                  Due
                </button>

                <button
                  type="button"
                  onClick={() => setPanel("activity")}
                  className={cn(
                    "relative z-10 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors",
                    panel === "activity" ? "text-white" : "text-muted-foreground hover:text-white"
                  )}
                >
                  <Ticket className="h-4 w-4" />
                  Activity
                </button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            {panel === "due" ? (
              props.dueSoonAssets.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-muted-foreground">
                  No assets due for service in the next 7 days.
                </div>
              ) : (
                <div className="grid gap-2 md:grid-cols-2">
                  {props.dueSoonAssets.map((a) => {
                    const u = dueUrgencyPercent(a.nextServiceDateISO);
                    return (
                      <Link
                        key={a.id}
                        href={`/app/${orgSlug}/assets/${a.id}`}
                        className="group rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <div className="truncate text-sm font-medium">{a.name}</div>
                            <div className="mt-1 text-xs text-muted-foreground">
                              {a.location ?? "—"}
                            </div>
                          </div>
                          <Badge variant="secondary" className="bg-white/5">
                            {fmtISODate(a.nextServiceDateISO)}
                          </Badge>
                        </div>

                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                          <motion.div
                            className="h-full bg-web3-gradient opacity-45 group-hover:opacity-60"
                            initial={{ width: 0 }}
                            animate={{ width: `${u}%` }}
                            transition={{ duration: 0.45, ease: "easeOut" }}
                            aria-label={`Urgency ${Math.round(u)}%`}
                          />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )
            ) : props.recentTickets.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-muted-foreground">
                No tickets yet. Create your first one to see activity here.
              </div>
            ) : (
              <div className="grid gap-2 md:grid-cols-2">
                {props.recentTickets.map((t) => {
                  const p = ticketStatusPercent(t.status);
                  return (
                    <Link
                      key={t.id}
                      href={`/app/${orgSlug}/tickets/${t.id}`}
                      className="group rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium">{t.title}</div>
                          <div className="mt-2 flex flex-wrap gap-2">
                            <Badge variant="secondary" className="bg-white/5">
                              {t.status}
                            </Badge>
                            <Badge variant="secondary" className="bg-white/5">
                              {t.priority}
                            </Badge>
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {fmtISODate(t.updatedAtISO)}
                        </div>
                      </div>

                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          className="h-full bg-web3-gradient opacity-45 group-hover:opacity-60"
                          initial={{ width: 0 }}
                          animate={{ width: `${p}%` }}
                          transition={{ duration: 0.45, ease: "easeOut" }}
                          aria-label={`Progress ${Math.round(p)}%`}
                        />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            <Separator className="bg-white/10" />

            <div className="grid gap-2 sm:grid-cols-2">
              <Button variant="outline" asChild className="web3-btn-outline web3-ring">
                <Link href={`/app/${orgSlug}/assets`}>Manage Assets</Link>
              </Button>
              <Button asChild className="bg-white text-black hover:bg-white/90">
                <Link href={`/app/${orgSlug}/tickets`}>Open Tickets Board</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
