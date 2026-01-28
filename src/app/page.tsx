'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { Menu, X, ArrowRight, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

type Feature = {
  title: string;
  desc: string;
  tag: string;
};

const phase1: Feature[] = [
  {
    title: 'Asset Registry + QR',
    desc: 'Daftar aset per lokasi + QR label untuk akses cepat ke detail aset dan histori.',
    tag: 'Phase 1',
  },
  {
    title: 'Ticketing Workflow',
    desc: 'OPEN → ASSIGNED → IN_PROGRESS → RESOLVED → CLOSED, lengkap dengan assignment teknisi.',
    tag: 'Phase 1',
  },
  {
    title: 'Multi-tenant by Design',
    desc: 'Satu aplikasi untuk banyak organisasi. Semua data ter-scope by org sejak awal.',
    tag: 'Phase 1',
  },
  {
    title: 'RBAC',
    desc: 'Role-based access (Admin, Technician, Viewer). Aman di UI dan API.',
    tag: 'Phase 1',
  },
];

const phase2: Feature[] = [
  {
    title: 'Preventive Maintenance + Checklists',
    desc: 'Maintenance plan per aset + checklist template + eksekusi checklist (V1.1).',
    tag: 'V1.1',
  },
  {
    title: 'Spare Parts + Cost Tracking',
    desc: 'Catat spare parts, labor, dan biaya lain per ticket untuk kontrol biaya (V1.2).',
    tag: 'V1.2',
  },
  {
    title: 'Reporting + Export',
    desc: 'Export CSV + filter + KPI ringkas untuk keputusan cepat (V1.3).',
    tag: 'V1.3',
  },
];

const steps = [
  {
    title: 'Scan / Open Asset',
    desc: 'Scan QR atau cari aset, lihat status, histori tiket, dan schedule maintenance.',
  },
  {
    title: 'Work the Ticket',
    desc: 'Assign teknisi, update status, dan catat tindakan/temuan dengan rapi.',
  },
  {
    title: 'Run Checklist',
    desc: 'Execute checklist preventive, trigger follow-up ticket bila ada temuan.',
  },
  {
    title: 'Track Cost & Export',
    desc: 'Rekam parts & cost, lalu export laporan untuk audit & operasional.',
  },
];

const MotionDiv = motion.div;

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: 0.06 * i, ease: 'easeOut' },
  }),
};

function GlowCard({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <MotionDiv
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, ease: 'easeOut', delay }}
      whileHover={{ y: -4, scale: 1.01 }}
      className={cn(
        'group relative rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.06)] backdrop-blur-xl',
        'transition-[box-shadow,transform] duration-200',
        'hover:shadow-[0_0_0_1px_rgba(255,255,255,0.14),0_0_40px_rgba(99,102,241,0.14)]',
        className
      )}
    >
      <div className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 blur-xl transition-opacity duration-200 group-hover:opacity-100"
           style={{
             background:
               'radial-gradient(600px circle at 20% 10%, rgba(99,102,241,0.25), transparent 45%), radial-gradient(500px circle at 80% 40%, rgba(56,189,248,0.18), transparent 45%), radial-gradient(500px circle at 40% 90%, rgba(168,85,247,0.18), transparent 45%)',
           }}
      />
      <div className="relative">{children}</div>
    </MotionDiv>
  );
}

function SectionTitle({
  kicker,
  title,
  desc,
}: {
  kicker: string;
  title: string;
  desc?: string;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.22em] text-muted-foreground">
        <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
        {kicker}
      </div>
      <h2 className="mt-2 text-balance text-2xl font-semibold tracking-tight md:text-3xl">
        {title}
      </h2>
      {desc ? (
        <p className="mt-2 max-w-2xl text-pretty text-sm text-muted-foreground md:text-base">
          {desc}
        </p>
      ) : null}
    </div>
  );
}

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [focus, setFocus] = useState<'phase2' | 'phase1'>('phase2');

  const features = useMemo(() => (focus === 'phase2' ? phase2 : phase1), [focus]);

  // Subtle top scroll progress bar
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 30, mass: 0.2 });

  return (
    <main className="relative min-h-screen overflow-hidden bg-background">
      {/* Scroll progress */}
      <motion.div
        style={{ scaleX }}
        className="fixed left-0 top-0 z-[60] h-[2px] w-full origin-left bg-gradient-to-r from-indigo-400 via-cyan-300 to-fuchsia-400 opacity-80"
      />

      {/* Animated background orbs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.18),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_60%,rgba(56,189,248,0.12),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_30%,rgba(168,85,247,0.12),transparent_55%)]" />
        <div className="absolute inset-0 [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:64px_64px] opacity-35" />

        <MotionDiv
          aria-hidden
          className="absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.35), transparent 55%)' }}
          animate={{ x: [0, 40, -20, 0], y: [0, -20, 30, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        />
        <MotionDiv
          aria-hidden
          className="absolute -bottom-56 right-[-120px] h-[520px] w-[520px] rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.28), transparent 55%)' }}
          animate={{ x: [0, -30, 25, 0], y: [0, 25, -15, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      {/* Header */}
      <header className="relative z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-6 md:py-7">
          <Link href="#" className="group flex items-center gap-3">
            <div className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] shadow-[0_0_0_1px_rgba(255,255,255,0.06)] backdrop-blur-xl">
              <div className="absolute inset-0 opacity-70"
                   style={{ background: 'conic-gradient(from 180deg, rgba(99,102,241,0.6), rgba(56,189,248,0.55), rgba(168,85,247,0.55), rgba(99,102,241,0.6))' }}
              />
              <div className="absolute inset-[1px] rounded-2xl bg-background" />
              <Sparkles className="relative h-5 w-5 text-white/80" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-tight">AMCC</div>
              <div className="text-xs text-muted-foreground">Asset & Maintenance Command Center</div>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-2 md:flex">
            <Button variant="ghost" asChild className="hover:bg-white/5">
              <Link href="#features">Features</Link>
            </Button>
            <Button variant="ghost" asChild className="hover:bg-white/5">
              <Link href="#roadmap">Roadmap</Link>
            </Button>
            <Button variant="ghost" asChild className="hover:bg-white/5">
              <Link href="#workflow">Workflow</Link>
            </Button>
            <Button variant="outline" asChild className="border-white/15 bg-white/[0.03] hover:bg-white/[0.06]">
              <Link href="/login">Login</Link>
            </Button>
            <Button asChild className="bg-white text-black hover:bg-white/90">
              <Link href="/app/demo/dashboard">
                Open Demo <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </nav>

          {/* Mobile */}
          <div className="flex items-center gap-2 md:hidden">
            <Button variant="outline" asChild className="border-white/15 bg-white/[0.03] hover:bg-white/[0.06]">
              <Link href="/app/demo/dashboard">Demo</Link>
            </Button>
            <Button
              variant="outline"
              className="border-white/15 bg-white/[0.03] hover:bg-white/[0.06]"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Mobile menu overlay */}
        <AnimatePresence>
          {menuOpen ? (
            <MotionDiv
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm"
              onClick={() => setMenuOpen(false)}
            >
              <MotionDiv
                initial={{ y: 18, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 10, opacity: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="mx-auto mt-4 w-[92%] max-w-md rounded-3xl border border-white/10 bg-background/90 p-4 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold">Navigation</div>
                  <Button
                    variant="outline"
                    className="border-white/15 bg-white/[0.03] hover:bg-white/[0.06]"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Close menu"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>

                <div className="mt-4 grid gap-2">
                  {[{ href: '#features', label: 'Features' }, { href: '#roadmap', label: 'Roadmap' }, { href: '#workflow', label: 'Workflow' }].map(
                    (it) => (
                      <Link
                        key={it.href}
                        href={it.href}
                        onClick={() => setMenuOpen(false)}
                        className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm hover:bg-white/[0.06]"
                      >
                        {it.label}
                      </Link>
                    )
                  )}

                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <Button variant="outline" asChild className="border-white/15 bg-white/[0.03] hover:bg-white/[0.06]">
                      <Link href="/login" onClick={() => setMenuOpen(false)}>
                        Login
                      </Link>
                    </Button>
                    <Button asChild className="bg-white text-black hover:bg-white/90">
                      <Link href="/app/demo/dashboard" onClick={() => setMenuOpen(false)}>
                        Open Demo
                      </Link>
                    </Button>
                  </div>
                </div>
              </MotionDiv>
            </MotionDiv>
          ) : null}
        </AnimatePresence>
      </header>

      {/* Hero */}
      <section className="relative z-10">
        <div className="mx-auto max-w-6xl px-5 pb-12 pt-10 md:px-6 md:pb-16 md:pt-14">
          <div className="grid gap-10 md:grid-cols-12 md:items-center">
            <div className="md:col-span-7">
              <MotionDiv
                variants={fadeUp}
                initial="hidden"
                animate="show"
                custom={0}
                className="flex flex-wrap items-center gap-2"
              >
                <Badge className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs">
                  Phase 1 Shipped
                </Badge>
                <Badge className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs">
                  Phase 2 (V1) In Progress
                </Badge>
                <Badge className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs">
                  Web3-style UI • Bento • Glass
                </Badge>
              </MotionDiv>

              <MotionDiv variants={fadeUp} initial="hidden" animate="show" custom={1}>
                <h1 className="mt-6 text-balance text-4xl font-semibold tracking-tight md:text-6xl">
                  Operasional aset, ticketing, dan maintenance{' '}
                  <span className="bg-gradient-to-r from-indigo-300 via-cyan-200 to-fuchsia-300 bg-clip-text text-transparent">
                    dalam satu command center
                  </span>
                  .
                </h1>
              </MotionDiv>

              <MotionDiv variants={fadeUp} initial="hidden" animate="show" custom={2}>
                <p className="mt-5 max-w-2xl text-pretty text-base text-muted-foreground md:text-lg">
                  Fondasi MVP sudah terkirim. Sekarang kita rework experience halaman Home supaya lebih modern,
                  interaktif, mobile-friendly, dan siap jadi “front door” untuk Phase 2.
                </p>
              </MotionDiv>

              <MotionDiv variants={fadeUp} initial="hidden" animate="show" custom={3} className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="bg-white text-black hover:bg-white/90">
                  <Link href="/app/demo/dashboard">
                    Open Demo <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-white/15 bg-white/[0.03] hover:bg-white/[0.06]"
                >
                  <Link href="#features">Explore Modules</Link>
                </Button>
              </MotionDiv>

              {/* Stats */}
              <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { k: 'MVP', v: 'Done', d: 'Assets + Tickets + RBAC' },
                  { k: 'Phase 2', v: 'Next', d: 'PM + Costs + Export' },
                  { k: 'Goal', v: 'Sellable', d: 'V1 baseline' },
                ].map((s, i) => (
                  <GlowCard key={s.k} delay={0.05 * i} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-mono uppercase tracking-[0.22em] text-muted-foreground">{s.k}</div>
                      <span className="h-2 w-2 rounded-full bg-white/30" />
                    </div>
                    <div className="mt-2 text-2xl font-semibold tracking-tight">{s.v}</div>
                    <div className="mt-1 text-sm text-muted-foreground">{s.d}</div>
                  </GlowCard>
                ))}
              </div>
            </div>

            {/* Right preview */}
            <div className="md:col-span-5">
              <GlowCard className="p-0">
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                  <div>
                    <div className="text-xs font-mono uppercase tracking-[0.22em] text-muted-foreground">Live Preview</div>
                    <div className="mt-1 text-sm font-semibold">Command Center Snapshot</div>
                  </div>
                  <Badge className="rounded-full border border-white/10 bg-white/[0.04]">UI</Badge>
                </div>

                <div className="space-y-4 p-5">
                  <div className="grid grid-cols-3 gap-3">
                    {[{ t: 'Assets', v: '128' }, { t: 'Open', v: '14' }, { t: 'Due', v: '6' }].map((x) => (
                      <div key={x.t} className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                        <div className="text-xs text-muted-foreground">{x.t}</div>
                        <div className="mt-1 text-lg font-semibold tracking-tight">{x.v}</div>
                        <div className="mt-2 h-1.5 rounded-full bg-white/10">
                          <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-indigo-400 via-cyan-300 to-fuchsia-400 opacity-80" />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-semibold">Activity</div>
                      <div className="text-xs font-mono text-muted-foreground">Updated • ●</div>
                    </div>

                    <div className="mt-3 space-y-2">
                      {[72, 56, 84, 62].map((w, i) => (
                        <div key={i} className="flex items-center gap-3">
                          <span className="h-2 w-2 rounded-full bg-white/25" />
                          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
                            <motion.div
                              className="h-full bg-gradient-to-r from-indigo-400 via-cyan-300 to-fuchsia-400 opacity-70"
                              initial={{ width: 0 }}
                              whileInView={{ width: `${w}%` }}
                              viewport={{ once: true, amount: 0.4 }}
                              transition={{ duration: 0.7, ease: 'easeOut', delay: 0.06 * i }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      {[{ t: 'Maintenance', v: 'Active' }, { t: 'Export', v: 'CSV Ready' }].map((b) => (
                        <div key={b.t} className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                          <div className="text-xs font-mono uppercase tracking-[0.22em] text-muted-foreground">{b.t}</div>
                          <div className="mt-1 text-sm font-semibold">{b.v}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-muted-foreground">
                    Tip: Hover cards untuk glow + micro-interactions.
                  </div>
                </div>
              </GlowCard>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10">
        <div className="mx-auto max-w-6xl px-5 py-12 md:px-6 md:py-16">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <SectionTitle
              kicker="Modules"
              title="Bento modules that feel premium"
              desc="Gunakan toggle Phase untuk melihat modul yang sudah shipped vs yang akan di-deliver di Phase 2."
            />

            {/* Segmented control (interactive) */}
            <div className="relative flex w-full max-w-md items-center rounded-2xl border border-white/10 bg-white/[0.03] p-1 backdrop-blur-xl md:w-auto">
              <motion.div
                layoutId="seg"
                className={cn(
                  'absolute top-1 h-[calc(100%-8px)] w-[calc(50%-4px)] rounded-xl bg-white/10',
                  focus === 'phase2' ? 'left-[calc(50%+2px)]' : 'left-1'
                )}
                transition={{ type: 'spring', stiffness: 280, damping: 28 }}
              />
              <button
                type="button"
                onClick={() => setFocus('phase1')}
                className={cn(
                  'relative z-10 flex-1 rounded-xl px-3 py-2 text-sm transition-colors',
                  focus === 'phase1' ? 'text-white' : 'text-muted-foreground hover:text-white'
                )}
              >
                Phase 1
              </button>
              <button
                type="button"
                onClick={() => setFocus('phase2')}
                className={cn(
                  'relative z-10 flex-1 rounded-xl px-3 py-2 text-sm transition-colors',
                  focus === 'phase2' ? 'text-white' : 'text-muted-foreground hover:text-white'
                )}
              >
                Phase 2
              </button>
            </div>
          </div>

          <Separator className="my-8 bg-white/10" />

          <div className="grid gap-4 md:grid-cols-12">
            {features.map((f, idx) => (
              <GlowCard
                key={f.title}
                delay={0.03 * idx}
                className={cn(
                  idx === 0 ? 'md:col-span-7' : 'md:col-span-5',
                  idx === 2 ? 'md:col-span-6' : '',
                  idx === 3 ? 'md:col-span-6' : ''
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-base font-semibold tracking-tight">{f.title}</div>
                    <div className="mt-2 text-sm text-muted-foreground">{f.desc}</div>
                  </div>
                  <Badge className="rounded-full border border-white/10 bg-white/[0.04]">{f.tag}</Badge>
                </div>

                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full bg-gradient-to-r from-indigo-400 via-cyan-300 to-fuchsia-400 opacity-60"
                    initial={{ width: 0 }}
                    whileInView={{ width: focus === 'phase2' ? '78%' : '92%' }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{ duration: 0.75, ease: 'easeOut' }}
                  />
                </div>
              </GlowCard>
            ))}
          </div>

          <div className="mt-10">
            <GlowCard className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div>
                <div className="text-xs font-mono uppercase tracking-[0.22em] text-muted-foreground">Tech Stack</div>
                <div className="mt-2 text-sm text-muted-foreground">
                  Next.js • TypeScript • Tailwind • shadcn/ui • Prisma • PostgreSQL
                </div>
              </div>
              <Button asChild className="bg-white text-black hover:bg-white/90">
                <Link href="/app/demo/dashboard">
                  Open Demo <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </GlowCard>
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section id="roadmap" className="relative z-10">
        <div className="mx-auto max-w-6xl px-5 pb-12 md:px-6 md:pb-16">
          <SectionTitle
            kicker="Roadmap"
            title="Clear progress, clear next steps"
            desc="Roadmap dibuat ringkas untuk menguatkan trust: apa yang sudah shipped dan apa yang sedang dibangun."
          />

          <Separator className="my-8 bg-white/10" />

          <div className="grid gap-4 md:grid-cols-12">
            <GlowCard className="md:col-span-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-base font-semibold">Phase 1 — MVP</div>
                  <div className="mt-2 text-sm text-muted-foreground">
                    Fondasi multi-tenant + assets + tickets + dashboard.
                  </div>
                </div>
                <Badge className="rounded-full border border-white/10 bg-white/[0.04]">SHIPPED</Badge>
              </div>

              <div className="mt-4 grid gap-2">
                {['Auth + Multi-tenant + RBAC', 'Assets (CRUD) + QR', 'Tickets (CRUD) + status + assignment', 'Dashboard KPI (bento)'].map(
                  (it) => (
                    <div key={it} className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm">
                      {it}
                    </div>
                  )
                )}
              </div>
            </GlowCard>

            <GlowCard className="md:col-span-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-base font-semibold">Phase 2 — V1</div>
                  <div className="mt-2 text-sm text-muted-foreground">
                    Preventive maintenance, cost tracking, reporting/export.
                  </div>
                </div>
                <Badge className="rounded-full border border-white/10 bg-white/[0.04]">IN PROGRESS</Badge>
              </div>

              <div className="mt-4 grid gap-2">
                {['V1.1 Preventive Maintenance + Checklists', 'V1.2 Spare Parts + Cost Tracking', 'V1.3 Reporting + Export (CSV)'].map(
                  (it) => (
                    <div key={it} className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm">
                      {it}
                    </div>
                  )
                )}
              </div>
            </GlowCard>
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="relative z-10">
        <div className="mx-auto max-w-6xl px-5 pb-14 md:px-6 md:pb-20">
          <SectionTitle
            kicker="Workflow"
            title="Maintenance-driven workflow"
            desc="Didesain untuk operasional nyata: scan asset → work ticket → run checklist → track cost & export."
          />

          <div className="mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
            {steps.map((s, idx) => (
              <GlowCard key={s.title} delay={0.03 * idx}>
                <div className="flex items-center justify-between">
                  <Badge className="rounded-full border border-white/10 bg-white/[0.04] text-xs">STEP {String(idx + 1).padStart(2, '0')}</Badge>
                  <span className="h-2 w-2 rounded-full bg-white/25" />
                </div>
                <div className="mt-4 text-base font-semibold tracking-tight">{s.title}</div>
                <div className="mt-2 text-sm text-muted-foreground">{s.desc}</div>
              </GlowCard>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-10">
            <MotionDiv
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-8 shadow-[0_0_0_1px_rgba(255,255,255,0.06)] backdrop-blur-xl"
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-70"
                style={{
                  background:
                    'radial-gradient(700px circle at 10% 20%, rgba(99,102,241,0.22), transparent 50%), radial-gradient(700px circle at 90% 60%, rgba(56,189,248,0.18), transparent 55%), radial-gradient(600px circle at 50% 90%, rgba(168,85,247,0.16), transparent 55%)',
                }}
              />

              <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.22em] text-muted-foreground">
                    <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
                    Phase 2 Focus
                  </div>
                  <div className="mt-2 text-xl font-semibold tracking-tight">Ready to ship V1 features?</div>
                  <div className="mt-2 text-sm text-muted-foreground">
                    Mulai dari Preventive Maintenance + Checklists, lanjut ke cost tracking dan export.
                  </div>
                </div>

                <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                  <Button
                    variant="outline"
                    asChild
                    className="border-white/15 bg-white/[0.03] hover:bg-white/[0.06]"
                  >
                    <Link href="/login">Login</Link>
                  </Button>
                  <Button asChild className="bg-white text-black hover:bg-white/90">
                    <Link href="/app/demo/dashboard">
                      Open Demo <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </MotionDiv>
          </div>

          <footer className="mt-12 text-xs text-muted-foreground">
            © {new Date().getFullYear()} AMCC — Web3-inspired UI, built for real operations.
          </footer>
        </div>
      </section>
    </main>
  );
}