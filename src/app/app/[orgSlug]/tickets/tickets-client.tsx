"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { TicketPriority, TicketStatus } from "@prisma/client";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  LayoutGrid,
  List,
  Loader2,
  Plus,
  Search,
  SlidersHorizontal,
  Ticket,
  CircleDot, 
  UserCheck, 
  Activity, 
  CheckCircle2, 
  Lock,
} from "lucide-react";


import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import TicketQuickActions from "./_components/ticket-quick-actions";

type StatusFilter = "ALL" | TicketStatus;
type PriorityFilter = "ALL" | TicketPriority;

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

function fmtISO(iso: string) {
  return iso.slice(0, 10);
}

function chipTone(status: TicketStatus) {
  switch (status) {
    case TicketStatus.OPEN:
      return "bg-white/[0.03]";
    case TicketStatus.ASSIGNED:
      return "bg-white/[0.05]";
    case TicketStatus.IN_PROGRESS:
      return "bg-white/[0.07]";
    case TicketStatus.RESOLVED:
      return "bg-emerald-500/10 border-emerald-500/20";
    case TicketStatus.CLOSED:
      return "bg-white/[0.03] opacity-75";
    default:
      return "bg-white/[0.03]";
  }
}

export default function TicketsClient(props: {
  orgSlug: string;
  orgName: string;
  role: string;
  userId: string;

  q: string;
  status: StatusFilter;
  priority: PriorityFilter;

  page: number;
  pageSize: number;
  total: number;
  skip: number;
  hasPrev: boolean;
  hasNext: boolean;

  counts: Record<string, number>;
  tickets: Array<{
    id: string;
    title: string;
    status: TicketStatus;
    priority: TicketPriority;
    updatedAtISO: string;
    assigneeUserId: string | null;
    assigneeEmail: string | null;
    assetId: string | null;
    assetName: string | null;
  }>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [view, setView] = useState<"board" | "list">("board");
  const [qText, setQText] = useState(props.q);

  useEffect(() => setQText(props.q), [props.q]);

  const buildUrl = (q: string, page: number, status: StatusFilter, priority: PriorityFilter) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (status !== "ALL") sp.set("status", status);
    if (priority !== "ALL") sp.set("priority", priority);
    if (page > 1) sp.set("page", String(page));
    const qs = sp.toString();
    return `/app/${props.orgSlug}/tickets${qs ? `?${qs}` : ""}`;
  };

  const nav = (q: string, page: number, status: StatusFilter, priority: PriorityFilter) => {
    startTransition(() => {
      router.replace(buildUrl(q, page, status, priority), { scroll: false });
    });
  };

  const statusChips = useMemo(
    () => [
      { key: "ALL" as const, label: "All" },
      { key: TicketStatus.OPEN, label: "Open" },
      { key: TicketStatus.ASSIGNED, label: "Assigned" },
      { key: TicketStatus.IN_PROGRESS, label: "In Progress" },
      { key: TicketStatus.RESOLVED, label: "Resolved" },
      { key: TicketStatus.CLOSED, label: "Closed" },
    ],
    []
  );

  const priorityChips = useMemo(() => {
    const values = Object.values(TicketPriority) as TicketPriority[];
    return [{ key: "ALL" as const, label: "All" }].concat(
      values.map((p) => ({ key: p as any, label: String(p) }))
    );
  }, []);

  const columns = useMemo(() => {
    const colOrder: TicketStatus[] = [
      TicketStatus.OPEN,
      TicketStatus.ASSIGNED,
      TicketStatus.IN_PROGRESS,
      TicketStatus.RESOLVED,
      TicketStatus.CLOSED,
    ];
    const map = new Map<TicketStatus, typeof props.tickets>();
    colOrder.forEach((s) => map.set(s, []));
    props.tickets.forEach((t) => {
      map.set(t.status, [...(map.get(t.status) ?? []), t]);
    });
    return colOrder.map((s) => ({ status: s, items: map.get(s) ?? [] }));
  }, [props.tickets]);

  const showingFrom = props.tickets.length ? props.skip + 1 : 0;
  const showingTo = props.skip + props.tickets.length;

  const canAssignSelf = props.role !== "ADMIN" || props.role === "ADMIN"; // both allowed, server enforces rules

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
            Tickets{" "}
            <span className="bg-gradient-to-r from-indigo-300 via-cyan-200 to-fuchsia-300 bg-clip-text text-transparent">
              Operations
            </span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Org: <span className="text-foreground">{props.orgName}</span>
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative grid w-full max-w-[260px] grid-cols-2 items-center rounded-2xl border border-white/10 bg-white/[0.03] p-1">
            <motion.div
              className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-xl bg-white/10"
              animate={{ x: view === "list" ? "100%" : "0%" }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
            />
            <button
              type="button"
              onClick={() => setView("board")}
              className={cn("relative z-10 rounded-xl px-3 py-2 text-sm", view === "board" ? "text-white" : "text-muted-foreground hover:text-white")}
            >
              <span className="inline-flex items-center gap-2">
                <LayoutGrid className="h-4 w-4" /> Board
              </span>
            </button>
            <button
              type="button"
              onClick={() => setView("list")}
              className={cn("relative z-10 rounded-xl px-3 py-2 text-sm", view === "list" ? "text-white" : "text-muted-foreground hover:text-white")}
            >
              <span className="inline-flex items-center gap-2">
                <List className="h-4 w-4" /> List
              </span>
            </button>
          </div>

          <Button asChild className="bg-white text-black hover:bg-white/90">
            <Link href={`/app/${props.orgSlug}/tickets/new`}>
              <Plus className="mr-2 h-4 w-4" />
              Create Ticket
            </Link>
          </Button>
        </div>
      </motion.div>

      {/* KPI */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { title: "Open", value: props.counts.OPEN ?? 0, Icon: CircleDot },
          { title: "Assigned", value: props.counts.ASSIGNED ?? 0, Icon: UserCheck },
          { title: "In Progress", value: props.counts.IN_PROGRESS ?? 0, Icon: Activity },
          { title: "Resolved", value: props.counts.RESOLVED ?? 0, Icon: CheckCircle2 },
          { title: "Closed", value: props.counts.CLOSED ?? 0, Icon: Lock }, // ✅ tambahan
        ].map((s) => (
          <Card
            key={s.title}
            className="web3-card web3-card-interactive border-white/10 bg-background/40 backdrop-blur-md"
          >
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm text-muted-foreground">{s.title}</CardTitle>
                <s.Icon className="h-4 w-4 text-foreground/60" />
              </div>
            </CardHeader>
            <CardContent className="flex items-baseline justify-between">
              <div className="text-3xl font-semibold tracking-tight">{s.value}</div>
              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-2/3 bg-web3-gradient opacity-55" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>


      {/* Search + Filters */}
      <Card className="web3-card border-white/10 bg-background/40 backdrop-blur-md">
        <CardHeader className="space-y-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Search className="h-4 w-4 text-foreground/70" />
              Search & Filters
            </CardTitle>

            <Badge className="web3-chip">
              {isPending ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Updating
                </span>
              ) : (
                `${props.total} total`
              )}
            </Badge>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              nav(qText.trim(), 1, props.status, props.priority);
            }}
            className="grid gap-2 sm:grid-cols-[1fr_auto]"
          >
            <Input
              value={qText}
              onChange={(e) => setQText(e.target.value)}
              placeholder="Search title / description..."
              className="h-11 rounded-2xl border-white/10 bg-white/[0.03] placeholder:text-foreground/40"
            />
            <Button type="submit" variant="outline" className="web3-btn-outline web3-ring h-11">
              Search
            </Button>
          </form>

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                <SlidersHorizontal className="h-4 w-4" /> Status:
              </div>
              {statusChips.map((c) => {
                const active = props.status === c.key;
                return (
                  <button
                    key={String(c.key)}
                    type="button"
                    onClick={() => nav(props.q, 1, c.key as any, props.priority)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs transition",
                      active
                        ? "border-white/20 bg-white/10 text-white"
                        : "border-white/10 bg-white/[0.03] text-muted-foreground hover:bg-white/[0.06] hover:text-white"
                    )}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                <SlidersHorizontal className="h-4 w-4" /> Priority:
              </div>
              {priorityChips.map((c) => {
                const active = props.priority === c.key;
                return (
                  <button
                    key={String(c.key)}
                    type="button"
                    onClick={() => nav(props.q, 1, props.status, c.key as any)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs transition",
                      active
                        ? "border-white/20 bg-white/10 text-white"
                        : "border-white/10 bg-white/[0.03] text-muted-foreground hover:bg-white/[0.06] hover:text-white"
                    )}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          <AnimatePresence mode="wait">
            {view === "board" ? (
              <motion.div
                key="board"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.25 }}
                className="grid gap-3 lg:grid-cols-5"
              >
                {columns.map((col) => (
                  <div key={col.status} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-semibold">{col.status}</div>
                      <Badge variant="secondary" className="bg-white/5 border border-white/10">
                        {col.items.length}
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      {col.items.length === 0 ? (
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-muted-foreground">
                          Empty
                        </div>
                      ) : (
                        col.items.map((t) => (
                          <div
                            key={t.id}
                            className="rounded-2xl border border-white/10 bg-white/5 p-4 hover:bg-white/10 transition"
                          >
                            <Link
                              href={`/app/${props.orgSlug}/tickets/${t.id}`}
                              className="block"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <div className="truncate text-sm font-semibold tracking-tight">
                                    {t.title}
                                  </div>
                                  <div className="mt-2 flex flex-wrap gap-2">
                                    <Badge className={cn("border border-white/10", chipTone(t.status))}>
                                      {t.status}
                                    </Badge>
                                    <Badge variant="secondary" className="bg-white/5 border border-white/10">
                                      {t.priority}
                                    </Badge>
                                    {t.assetName ? (
                                      <Badge variant="secondary" className="bg-white/5 border border-white/10">
                                        Asset: {t.assetName}
                                      </Badge>
                                    ) : null}
                                  </div>
                                </div>

                                <ArrowRight className="h-4 w-4 text-foreground/50" />
                              </div>
                            </Link>

                            <div className="mt-3 flex flex-col gap-2">
                              <div className="text-xs text-muted-foreground">
                                Updated: {fmtISO(t.updatedAtISO)}
                                {t.assigneeEmail ? ` • ${t.assigneeEmail}` : ""}
                              </div>

                              <TicketQuickActions
                                orgSlug={props.orgSlug}
                                ticketId={t.id}
                                status={t.status}
                                userId={props.userId}
                                assigneeUserId={t.assigneeUserId}
                                canAssignSelf={canAssignSelf}
                              />
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="list"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.25 }}
                className="space-y-2"
              >
                {props.tickets.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-sm text-muted-foreground">
                    No tickets found.
                  </div>
                ) : (
                  props.tickets.map((t) => (
                    <Link
                      key={t.id}
                      href={`/app/${props.orgSlug}/tickets/${t.id}`}
                      className="group block rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold tracking-tight">
                            {t.title}
                          </div>
                          <div className="mt-2 flex flex-wrap gap-2">
                            <Badge className={cn("border border-white/10", chipTone(t.status))}>
                              {t.status}
                            </Badge>
                            <Badge variant="secondary" className="bg-white/5 border border-white/10">
                              {t.priority}
                            </Badge>
                            {t.assetName ? (
                              <Badge variant="secondary" className="bg-white/5 border border-white/10">
                                Asset: {t.assetName}
                              </Badge>
                            ) : null}
                          </div>
                          <div className="mt-2 text-xs text-muted-foreground">
                            Updated: {fmtISO(t.updatedAtISO)}
                            {t.assigneeEmail ? ` • ${t.assigneeEmail}` : ""}
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-foreground/50 group-hover:text-foreground" />
                      </div>

                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div className="h-full w-2/3 bg-web3-gradient opacity-45 group-hover:opacity-65" />
                      </div>
                    </Link>
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <Separator className="bg-white/10" />

          {/* Pagination (no refresh) */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-sm">
            <div className="text-muted-foreground">
              Showing {showingFrom}–{showingTo} of {props.total} • Page {props.page}
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                className="web3-btn-outline web3-ring"
                disabled={!props.hasPrev || isPending}
                onClick={() => props.hasPrev && nav(props.q, props.page - 1, props.status, props.priority)}
              >
                Prev
              </Button>
              <Button
                variant="outline"
                className="web3-btn-outline web3-ring"
                disabled={!props.hasNext || isPending}
                onClick={() => props.hasNext && nav(props.q, props.page + 1, props.status, props.priority)}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
