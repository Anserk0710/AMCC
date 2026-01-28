"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  CalendarClock,
  Loader2,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE" | "RETIRED";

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

function fmtISO(iso?: string | null) {
  if (!iso) return "-";
  return iso.slice(0, 10);
}

function StatusPill({ status }: { status: string }) {
  return (
    <Badge variant="secondary" className="bg-white/5 border border-white/10">
      {status}
    </Badge>
  );
}

export default function AssetsClient(props: {
  orgSlug: string;
  orgName: string;
  isAdmin: boolean;
  q: string;
  status: StatusFilter;
  page: number;
  pageSize: number;
  total: number;
  skip: number;
  hasPrev: boolean;
  hasNext: boolean;
  counts: { active: number; inactive: number; retired: number; dueSoon: number };
  assets: Array<{
    id: string;
    name: string;
    location: string;
    serialNumber: string | null;
    status: string;
    createdAtISO: string;
    nextServiceDateISO: string | null;
  }>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [view, setView] = useState<"cards" | "table">("cards");
  const [qText, setQText] = useState(props.q);

  // keep input in sync when user navigates via filter/pagination
  useEffect(() => setQText(props.q), [props.q]);

  const buildUrl = (q: string, page: number, status: StatusFilter) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (status && status !== "ALL") sp.set("status", status);
    if (page > 1) sp.set("page", String(page));
    const qs = sp.toString();
    return `/app/${props.orgSlug}/assets${qs ? `?${qs}` : ""}`;
  };

  const nav = (nextQ: string, nextPage: number, nextStatus: StatusFilter) => {
    startTransition(() => {
      router.replace(buildUrl(nextQ, nextPage, nextStatus), { scroll: false });
    });
  };

  const showingFrom = props.assets.length ? props.skip + 1 : 0;
  const showingTo = props.skip + props.assets.length;

  const statusChips = useMemo(
    () => [
      { key: "ALL" as const, label: "All" },
      { key: "ACTIVE" as const, label: "Active" },
      { key: "INACTIVE" as const, label: "Inactive" },
      { key: "RETIRED" as const, label: "Retired" },
    ],
    []
  );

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
            Assets{" "}
            <span className="bg-gradient-to-r from-indigo-300 via-cyan-200 to-fuchsia-300 bg-clip-text text-transparent">
              Registry
            </span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Scoped to org: <span className="text-foreground">{props.orgName}</span>
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative grid w-full max-w-[260px] grid-cols-2 items-center rounded-2xl border border-white/10 bg-white/[0.03] p-1">
            <motion.div
              className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-xl bg-white/10"
              animate={{ x: view === "table" ? "100%" : "0%" }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
            />
            <button
              type="button"
              onClick={() => setView("cards")}
              className={cn(
                "relative z-10 rounded-xl px-3 py-2 text-sm",
                view === "cards" ? "text-white" : "text-muted-foreground hover:text-white"
              )}
            >
              Cards
            </button>
            <button
              type="button"
              onClick={() => setView("table")}
              className={cn(
                "relative z-10 rounded-xl px-3 py-2 text-sm",
                view === "table" ? "text-white" : "text-muted-foreground hover:text-white"
              )}
            >
              Table
            </button>
          </div>

          {props.isAdmin ? (
            <Button asChild className="bg-white text-black hover:bg-white/90">
              <Link href={`/app/${props.orgSlug}/assets/new`}>
                <Plus className="mr-2 h-4 w-4" />
                New Asset
              </Link>
            </Button>
          ) : (
            <Button variant="outline" className="web3-btn-outline web3-ring" disabled>
              Admin only
            </Button>
          )}
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-12">
        {[
          { title: "Active", value: props.counts.active },
          { title: "Inactive", value: props.counts.inactive },
          { title: "Retired", value: props.counts.retired },
          { title: "Due Soon (7d)", value: props.counts.dueSoon, icon: CalendarClock },
        ].map((s, i) => (
          <motion.div
            key={s.title}
            variants={fade}
            initial="hidden"
            animate="show"
            custom={i + 1}
            className="md:col-span-3"
          >
            <Card className="web3-card web3-card-interactive border-white/10 bg-background/40 backdrop-blur-md">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm text-muted-foreground">{s.title}</CardTitle>
                  {s.icon ? <s.icon className="h-4 w-4 text-foreground/60" /> : <span className="h-2 w-2 rounded-full bg-white/25" />}
                </div>
              </CardHeader>
              <CardContent className="flex items-baseline justify-between">
                <div className="text-3xl font-semibold tracking-tight">{s.value}</div>
                <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-2/3 bg-web3-gradient opacity-55" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Search + Filters */}
      <motion.div variants={fade} initial="hidden" animate="show" custom={6}>
        <Card className="web3-card border-white/10 bg-background/40 backdrop-blur-md">
          <CardHeader className="space-y-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Search className="h-4 w-4 text-foreground/70" />
                Search
              </CardTitle>

              <div className="flex items-center gap-2">
                {isPending ? (
                  <Badge className="web3-chip">
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Updating
                    </span>
                  </Badge>
                ) : (
                  <Badge className="web3-chip">{props.total} total</Badge>
                )}
              </div>
            </div>

            {/* ✅ No refresh: preventDefault + router.replace */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                nav(qText.trim(), 1, props.status);
              }}
              className="grid gap-2 sm:grid-cols-[1fr_auto]"
            >
              <div className="relative">
                <Input
                  value={qText}
                  onChange={(e) => setQText(e.target.value)}
                  placeholder="Search name / location / serial..."
                  className="h-11 rounded-2xl border-white/10 bg-white/[0.03] pr-10 placeholder:text-foreground/40"
                />
                {qText ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQText("");
                      nav("", 1, props.status);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl border border-white/10 bg-white/[0.03] p-2 text-foreground/70 hover:bg-white/[0.06]"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </div>

              <Button type="submit" variant="outline" className="web3-btn-outline web3-ring h-11">
                Search
              </Button>
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                <SlidersHorizontal className="h-4 w-4" />
                Status:
              </div>

              {statusChips.map((c) => {
                const active = props.status === c.key;
                return (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => nav(props.q, 1, c.key)}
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
          </CardHeader>

          <CardContent className="space-y-3">
            <AnimatePresence mode="wait">
              {view === "cards" ? (
                <motion.div
                  key="cards"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.25 }}
                  className="grid gap-3 md:grid-cols-2"
                >
                  {props.assets.length === 0 ? (
                    <div className="md:col-span-2 rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-sm text-muted-foreground">
                      No assets found.
                    </div>
                  ) : (
                    props.assets.map((a) => (
                      <Link
                        key={a.id}
                        href={`/app/${props.orgSlug}/assets/${a.id}`}
                        className="group rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold tracking-tight">
                              {a.name}
                            </div>
                            <div className="mt-1 text-xs text-muted-foreground">{a.location}</div>

                            <div className="mt-3 flex flex-wrap gap-2">
                              <StatusPill status={a.status} />
                              <Badge variant="secondary" className="bg-white/5 border border-white/10">
                                SN: {a.serialNumber ?? "-"}
                              </Badge>
                              <Badge variant="secondary" className="bg-white/5 border border-white/10">
                                Next: {fmtISO(a.nextServiceDateISO)}
                              </Badge>
                            </div>
                          </div>

                          <ArrowRight className="h-4 w-4 text-foreground/50 transition group-hover:text-foreground" />
                        </div>

                        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
                          <div className="h-full w-2/3 bg-web3-gradient opacity-45 group-hover:opacity-65" />
                        </div>
                      </Link>
                    ))
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="table"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-x-auto"
                >
                  <table className="w-full text-sm">
                    <thead className="text-muted-foreground">
                      <tr className="border-b border-white/10">
                        <th className="py-2 text-left font-medium">Name</th>
                        <th className="py-2 text-left font-medium">Location</th>
                        <th className="py-2 text-left font-medium">Serial</th>
                        <th className="py-2 text-left font-medium">Next Service</th>
                        <th className="py-2 text-left font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {props.assets.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-muted-foreground">
                            No assets found.
                          </td>
                        </tr>
                      ) : (
                        props.assets.map((a) => (
                          <tr key={a.id} className="border-b border-white/5 hover:bg-white/5">
                            <td className="py-3">
                              <Link
                                className="underline-offset-4 hover:underline"
                                href={`/app/${props.orgSlug}/assets/${a.id}`}
                              >
                                {a.name}
                              </Link>
                            </td>
                            <td className="py-3">{a.location}</td>
                            <td className="py-3">{a.serialNumber ?? "-"}</td>
                            <td className="py-3">{fmtISO(a.nextServiceDateISO)}</td>
                            <td className="py-3">
                              <StatusPill status={a.status} />
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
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
                  onClick={() => props.hasPrev && nav(props.q, props.page - 1, props.status)}
                >
                  Prev
                </Button>

                <Button
                  variant="outline"
                  className="web3-btn-outline web3-ring"
                  disabled={!props.hasNext || isPending}
                  onClick={() => props.hasNext && nav(props.q, props.page + 1, props.status)}
                >
                  Next
                </Button>
              </div>
            </div>

            {!props.isAdmin ? (
              <p className="text-xs text-muted-foreground">
                Role TECHNICIAN bersifat read-only untuk Assets (buat/edit/delete hanya ADMIN).
              </p>
            ) : null}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
