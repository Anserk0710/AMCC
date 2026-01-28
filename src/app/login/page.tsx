"use client";

import Link from "next/link";
import { useActionState, useMemo, useRef, useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Copy,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { loginAction } from "./action";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: 0.06 * i, ease: "easeOut" },
  }),
};

function useRafGlow() {
  const raf = useRef<number | null>(null);
  const [glow, setGlow] = useState({ x: 50, y: 35 });

  function onMove(e: React.MouseEvent<HTMLElement>) {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    if (raf.current) return;
    raf.current = requestAnimationFrame(() => {
      setGlow({
        x: Math.max(0, Math.min(100, x)),
        y: Math.max(0, Math.min(100, y)),
      });
      raf.current = null;
    });
  }

  return { glow, onMove };
}

type LoginState =
  | null
  | { ok: false; message: string }
  | { ok: true; redirectTo: string };

export default function LoginPage() {
  const [state, action, pending] = useActionState(
    loginAction as (prevState: LoginState, formData: FormData) => Promise<LoginState>,
    null
  );

  useEffect(() => {
    if (state?.ok) {
      localStorage.setItem("amcc_last_activity_ts", String(Date.now()));
      localStorage.removeItem("amcc_force_logout_ts");
      window.location.replace(state.redirectTo);
    }
  }, [state]);

  const [showPwd, setShowPwd] = useState(false);
  const [copied, setCopied] = useState<"email" | "pass" | null>(null);

  const demoEmail = "demo@amcc.local";
  const demoPass = "DemoPassword123!";

  async function copy(text: string, which: "email" | "pass") {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which);
      window.setTimeout(() => setCopied(null), 1200);
    } catch {
      // no-op (clipboard permission)
    }
  }

  const { glow: leftGlow, onMove: onMoveLeft } = useRafGlow();
  const { glow: cardGlow, onMove: onMoveCard } = useRafGlow();

  const leftGlowBg = useMemo(
    () =>
      ({
        background: `radial-gradient(650px circle at ${leftGlow.x}% ${leftGlow.y}%, rgba(99,102,241,0.22), transparent 55%),
                     radial-gradient(650px circle at ${Math.max(0, 100 - leftGlow.x)}% ${Math.min(
                       100,
                       leftGlow.y + 10
                     )}%, rgba(56,189,248,0.16), transparent 55%),
                     radial-gradient(700px circle at 40% 95%, rgba(168,85,247,0.14), transparent 60%)`,
      }) as React.CSSProperties,
    [leftGlow]
  );

  const cardGlowBg = useMemo(
    () =>
      ({
        background: `radial-gradient(600px circle at ${cardGlow.x}% ${cardGlow.y}%, rgba(99,102,241,0.22), transparent 55%),
                     radial-gradient(540px circle at ${Math.max(0, 100 - cardGlow.x)}% ${Math.min(
                       100,
                       cardGlow.y + 18
                     )}%, rgba(56,189,248,0.16), transparent 55%)`,
      }) as React.CSSProperties,
    [cardGlow]
  );

  return (
    <main className="relative min-h-screen overflow-hidden bg-background">
      {/* Background (selaras Home): grid + noise + orbs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-hero-grid" />
        <div className="absolute inset-0 bg-web3-noise opacity-25 mix-blend-overlay" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.18),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_70%,rgba(56,189,248,0.12),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_35%,rgba(168,85,247,0.12),transparent_55%)]" />

        <motion.div
          aria-hidden
          className="absolute -top-44 left-1/2 h-[560px] w-[560px] -translate-x-1/2 rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(99,102,241,0.35), transparent 55%)",
          }}
          animate={{ x: [0, 30, -20, 0], y: [0, -20, 26, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden
          className="absolute -bottom-56 right-[-140px] h-[560px] w-[560px] rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(56,189,248,0.26), transparent 55%)",
          }}
          animate={{ x: [0, -26, 18, 0], y: [0, 22, -14, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      {/* Top mini header */}
      <header className="relative z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-6 md:py-7">
          <Link href="/" className="group inline-flex items-center gap-3">
            <div className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] shadow-[0_0_0_1px_rgba(255,255,255,0.06)] backdrop-blur-xl">
              <div
                className="absolute inset-0 opacity-70"
                style={{
                  background:
                    "conic-gradient(from 180deg, rgba(99,102,241,0.6), rgba(56,189,248,0.55), rgba(168,85,247,0.55), rgba(99,102,241,0.6))",
                }}
              />
              <div className="absolute inset-[1px] rounded-2xl bg-background" />
              <Sparkles className="relative h-5 w-5 text-white/80" />
            </div>

            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-tight">AMCC</div>
              <div className="text-xs text-muted-foreground">
                Secure workspace access
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Badge className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
              ACCESS
            </Badge>
            <Button
              asChild
              variant="outline"
              className="border-white/15 bg-white/[0.03] hover:bg-white/[0.06]"
            >
              <Link href="/">Home</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <section className="relative z-10">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 pb-14 md:grid-cols-12 md:gap-8 md:px-6 md:pb-20">
          {/* Left info panel */}
          <motion.div
            className="md:col-span-5"
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={0}
          >
            <div
              onMouseMove={onMoveLeft}
              className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.06)] backdrop-blur-xl"
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-0 blur-xl transition-opacity duration-200 group-hover:opacity-100"
                style={leftGlowBg}
              />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[rgba(34,211,238,0.45)] to-transparent" />

              <div className="relative">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="rounded-full border border-white/10 bg-white/[0.04]">
                    Phase 1 Shipped
                  </Badge>
                  <Badge className="rounded-full border border-white/10 bg-white/[0.04]">
                    Phase 2 In Progress
                  </Badge>
                  <Badge className="rounded-full border border-white/10 bg-white/[0.04]">
                    Web3 UI
                  </Badge>
                </div>

                <h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight md:text-4xl">
                  Login to{" "}
                  <span className="bg-gradient-to-r from-indigo-300 via-cyan-200 to-fuchsia-300 bg-clip-text text-transparent">
                    your command center
                  </span>
                  .
                </h1>

                <p className="mt-3 text-sm text-muted-foreground md:text-base">
                  Tampilan Web3 modern, tapi sistemnya tetap clean: akses aman ke
                  workspace kamu.
                </p>

                <div className="mt-6 grid gap-3">
                  {[
                    {
                      title: "Secure by default",
                      desc: "Validasi server action + feedback error yang jelas.",
                    },
                    {
                      title: "Fast, mobile-friendly",
                      desc: "Layout responsif, input nyaman, interaksi halus.",
                    },
                    {
                      title: "Micro-interactions",
                      desc: "Glow + motion yang subtle untuk kesan premium.",
                    },
                  ].map((it) => (
                    <div
                      key={it.title}
                      className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                    >
                      <div className="flex items-center gap-2 text-sm font-semibold">
                        <ShieldCheck className="h-4 w-4 text-white/70" />
                        {it.title}
                      </div>
                      <div className="mt-1 text-sm text-muted-foreground">
                        {it.desc}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 text-xs text-muted-foreground">
                  Tip: pastikan demo route aktif untuk preview UI.
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right login card */}
          <motion.div
            className="md:col-span-7"
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={1}
          >
            <div
              onMouseMove={onMoveCard}
              className="group relative mx-auto w-full max-w-lg"
            >
              <Card className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] shadow-[0_0_0_1px_rgba(255,255,255,0.06)] backdrop-blur-xl">
                <div
                  className="pointer-events-none absolute inset-0 opacity-0 blur-xl transition-opacity duration-200 group-hover:opacity-100"
                  style={cardGlowBg}
                />
                <div className="pointer-events-none absolute inset-0 bg-web3-noise opacity-15 mix-blend-overlay" />
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[rgba(34,211,238,0.45)] to-transparent" />

                <CardHeader className="relative space-y-2 pb-4">
                  <div className="flex items-center justify-between gap-3">
                    <CardTitle className="text-2xl tracking-tight">
                      Sign in
                    </CardTitle>
                    <Badge className="rounded-full border border-white/10 bg-white/[0.04]">
                      BETA
                    </Badge>
                  </div>
                  <p className="text-sm text-foreground/70">
                    Secure access to your workspace.
                  </p>
                </CardHeader>

                <CardContent className="relative space-y-5">
                  <form action={action} className="space-y-3">
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                      className="space-y-2"
                    >
                      <label className="text-xs font-mono uppercase tracking-[0.22em] text-muted-foreground">
                        Email
                      </label>
                      <Input
                        name="email"
                        type="email"
                        placeholder="you@company.com"
                        required
                        className={cn(
                          "h-11 rounded-2xl border-white/10 bg-white/[0.03] placeholder:text-foreground/40",
                          "focus-visible:ring-2 focus-visible:ring-white/20 focus-visible:ring-offset-0"
                        )}
                      />
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, ease: "easeOut", delay: 0.05 }}
                      className="space-y-2"
                    >
                      <label className="text-xs font-mono uppercase tracking-[0.22em] text-muted-foreground">
                        Password
                      </label>

                      <div className="relative">
                        <Input
                          name="password"
                          type={showPwd ? "text" : "password"}
                          placeholder="••••••••••"
                          required
                          className={cn(
                            "h-11 rounded-2xl border-white/10 bg-white/[0.03] pr-12 placeholder:text-foreground/40",
                            "focus-visible:ring-2 focus-visible:ring-white/20 focus-visible:ring-offset-0"
                          )}
                        />

                        <button
                          type="button"
                          onClick={() => setShowPwd((v) => !v)}
                          aria-label={showPwd ? "Hide password" : "Show password"}
                          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl border border-white/10 bg-white/[0.03] p-2 text-foreground/70 hover:bg-white/[0.06] hover:text-foreground"
                        >
                          {showPwd ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <label className="flex items-center gap-2 text-xs text-muted-foreground">
                          <input
                            type="checkbox"
                            className="h-4 w-4 rounded border-white/20 bg-white/[0.02]"
                          />
                          Remember me
                        </label>

                        <span className="text-xs text-muted-foreground">
                          {/* placeholder link (kalau route belum ada) */}
                          Need help?{" "}
                          <span className="text-foreground/75">
                            Contact admin
                          </span>
                        </span>
                      </div>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
                    >
                      <Button
                        type="submit"
                        disabled={pending}
                        className={cn(
                          "h-11 w-full rounded-2xl",
                          "bg-white text-black hover:bg-white/90",
                          "transition-transform active:scale-[0.98]"
                        )}
                      >
                        <span className="inline-flex items-center gap-2">
                          {pending ? (
                            <>
                              <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/25 border-t-black" />
                              Signing in...
                            </>
                          ) : (
                            <>
                              Sign in <ArrowRight className="h-4 w-4" />
                            </>
                          )}
                        </span>
                      </Button>
                    </motion.div>
                  </form>

                  {/* Error message */}
                  <AnimatePresence>
                    {state?.ok === false ? (
                      <motion.p
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200"
                      >
                        {state.message}
                      </motion.p>
                    ) : null}
                  </AnimatePresence>

                  <Separator className="bg-white/10" />

                  {/* Demo credentials (interactive copy) */}
                  <div className="space-y-3 text-xs text-muted-foreground">
                    <div className="text-xs font-mono uppercase tracking-[0.22em] text-muted-foreground">
                      Demo credentials
                    </div>

                    <div className="grid gap-2">
                      <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                        <code className="truncate font-mono text-[11px] tracking-wide text-foreground/80">
                          {demoEmail}
                        </code>
                        <Button
                          type="button"
                          variant="outline"
                          className="h-8 rounded-xl border-white/15 bg-white/[0.03] px-3 hover:bg-white/[0.06]"
                          onClick={() => copy(demoEmail, "email")}
                        >
                          {copied === "email" ? (
                            <span className="inline-flex items-center gap-2">
                              <Check className="h-4 w-4" /> Copied
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-2">
                              <Copy className="h-4 w-4" /> Copy
                            </span>
                          )}
                        </Button>
                      </div>

                      <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                        <code className="truncate font-mono text-[11px] tracking-wide text-foreground/80">
                          {demoPass}
                        </code>
                        <Button
                          type="button"
                          variant="outline"
                          className="h-8 rounded-xl border-white/15 bg-white/[0.03] px-3 hover:bg-white/[0.06]"
                          onClick={() => copy(demoPass, "pass")}
                        >
                          {copied === "pass" ? (
                            <span className="inline-flex items-center gap-2">
                              <Check className="h-4 w-4" /> Copied
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-2">
                              <Copy className="h-4 w-4" /> Copy
                            </span>
                          )}
                        </Button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <Link
                        href="/"
                        className="text-foreground/75 underline-offset-4 hover:text-foreground hover:underline"
                      >
                        Back to Home
                      </Link>

                      <span className="font-mono text-[11px] tracking-widest text-foreground/45">
                        SYSTEM<span className="cursor-blink">▍</span>
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}