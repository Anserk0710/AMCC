"use client";

import Link from "next/link";
import { ReactNode, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  Wrench,
  Ticket,
  Settings,
  LogOut,
  Home,
  ChevronDown,
  Menu,
  X,
  LucideIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logoutAction } from "@/app/logout/action";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

type OrgItem = { id: string; name: string; slug: string };

function NavLink({
  href,
  label,
  icon: Icon,
  disabled,
  pathname,
  onClick,
  collapsed,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  disabled?: boolean;
  pathname: string | null;
  onClick: () => void;
  collapsed: boolean;
}) {
  const active = pathname?.startsWith(href);

  return (
    <Link
      href={disabled ? "#" : href}
      className={cn(
        "group relative flex items-center rounded-2xl text-sm transition",
        collapsed ? "justify-center px-2 py-2.5" : "gap-3 px-3 py-2.5",
        disabled
          ? "cursor-not-allowed text-muted-foreground/60 opacity-70"
          : "hover:bg-white/5 hover:text-foreground",
        active && !disabled
          ? "bg-white/7 text-foreground shadow-[0_0_0_1px_rgba(255,255,255,0.10)]"
          : "text-muted-foreground"
      )}
      onClick={onClick}
      aria-disabled={disabled}
      aria-label={label}
      title={collapsed ? label : undefined}
    >
      <Icon
        className={cn(
          "h-4 w-4",
          active ? "text-foreground" : "text-foreground/70"
        )}
      />

      {!collapsed ? <span className="flex-1">{label}</span> : null}

      {active && !disabled ? (
        <span
          className={cn(
            "h-2 w-2 rounded-full bg-white/35",
            collapsed ? "absolute right-2" : ""
          )}
        />
      ) : null}
    </Link>
  );
}

function ToggleRow({
  collapsed,
  onToggle,
  expandedUI,
}: {
  collapsed: boolean;
  onToggle: () => void;
  expandedUI: boolean;
}) {
  const Icon = collapsed ? ChevronRight : ChevronLeft;
  const label = collapsed ? "Expand Sidebar" : "Collapse Sidebar";

  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "hidden md:flex w-full items-center rounded-2xl text-sm transition",
        expandedUI ? "gap-3 px-3 py-2.5" : "justify-center px-2 py-2.5",
        "text-muted-foreground hover:bg-white/5 hover:text-foreground"
      )}
      aria-label={label}
      title={!expandedUI ? label : undefined}
    >
      <Icon className="h-4 w-4 text-foreground/70" />
      {expandedUI ? <span className="flex-1">{label}</span> : null}
    </button>
  );
}

export default function OrgShell({
  children,
  userEmail,
  orgSlug,
  orgName,
  role,
  isAdmin,
  orgs,
}: {
  children: ReactNode;
  userEmail: string;
  orgSlug: string;
  orgName: string;
  role: string;
  isAdmin: boolean;
  orgs: OrgItem[];
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Desktop only
  const [collapsed, setCollapsed] = useState(false);
  const [peek, setPeek] = useState(false);

  // lock expanded while org dropdown is open
  const [orgMenuOpen, setOrgMenuOpen] = useState(false);

  useEffect(() => {
    try {
      const v = window.localStorage.getItem("amcc.sidebarCollapsed");
      if (v === "1") setCollapsed(true);
    } catch {}
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem("amcc.sidebarCollapsed", collapsed ? "1" : "0");
    } catch {}
  }, [collapsed]);

  const nav = useMemo(
    () => [
      { label: "Dashboard", href: `/app/${orgSlug}/dashboard`, icon: LayoutDashboard },
      { label: "Assets", href: `/app/${orgSlug}/assets`, icon: Wrench },
      { label: "Tickets", href: `/app/${orgSlug}/tickets`, icon: Ticket },
    ],
    [orgSlug]
  );

  // Expanded UI when: not collapsed OR hover-peek OR org dropdown open.
  const expandedUI = !collapsed || peek || orgMenuOpen;

  // ✅ Fixed sidebar width (for content inset). (w-72 = 18rem, w-20 = 5rem)
  const sidebarInset = expandedUI ? "18rem" : "5rem";

  const SidebarContent = ({ expanded }: { expanded: boolean }) => (
    <div className="web3-shell flex h-full flex-col">
      <div className={cn("space-y-3", expanded ? "p-4" : "p-3")}>
        <div
          className={cn(
            "flex items-start justify-between gap-3",
            expanded ? "" : "flex-col items-center gap-2"
          )}
        >
          <div className={cn("space-y-1", expanded ? "" : "text-center")}>
            <div
              className={cn(
                "font-semibold tracking-tight uppercase",
                expanded ? "text-sm" : "text-[9px] tracking-[0.28em]"
              )}
            >
              <span className="text-web3-gradient">AMCC</span>
            </div>

            {expanded ? (
              <div className="text-xs text-muted-foreground">
                Signed in as <span className="text-foreground/90">{userEmail}</span>
              </div>
            ) : null}
          </div>

          {expanded ? (
            <Badge className="web3-chip border-white/10 bg-background/35 text-foreground">
              {role}
            </Badge>
          ) : (
            <Badge
              className="web3-chip border-white/10 bg-background/35 text-foreground"
              title={role}
            >
              {role.slice(0, 1)}
            </Badge>
          )}
        </div>

        {expanded ? (
          <DropdownMenu
            open={orgMenuOpen}
            onOpenChange={(v) => {
              setOrgMenuOpen(v);
              // kalau sidebar collapsed, kunci expanded selama menu terbuka
              if (collapsed) setPeek(v);
            }}
          >
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-between web3-btn-outline web3-ring"
              >
                <span className="truncate">Org: {orgName}</span>
                <ChevronDown className="h-4 w-4 text-foreground/70" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              sideOffset={8}
              className="w-72 border-white/10 bg-background/60 backdrop-blur-xl"
              onPointerEnter={() => {
                if (collapsed) setPeek(true);
              }}
            >
              {orgs.map((m) => (
                <DropdownMenuItem key={m.id} asChild className="focus:bg-white/5">
                  <Link
                    href={`/app/${m.slug}/dashboard`}
                    onClick={() => {
                      setMobileOpen(false);
                      setOrgMenuOpen(false);
                    }}
                  >
                    {m.name}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>

      <Separator className="web3-divider" />

      <nav className="p-2 space-y-1">
        <ToggleRow
          collapsed={collapsed}
          expandedUI={expanded}
          onToggle={() => {
            setPeek(false);
            setCollapsed((v) => !v);
          }}
        />

        {nav.map((it) => (
          <NavLink
            key={it.href}
            {...it}
            pathname={pathname}
            onClick={() => setMobileOpen(false)}
            collapsed={!expanded}
          />
        ))}

        <Separator className={cn("web3-divider", expanded ? "my-3" : "my-2")} />

        {isAdmin ? (
          <NavLink
            href={`/app/${orgSlug}/settings`}
            label="Settings"
            icon={Settings}
            pathname={pathname}
            onClick={() => setMobileOpen(false)}
            collapsed={!expanded}
          />
        ) : expanded ? (
          <div className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm text-muted-foreground/60 opacity-70">
            <Settings className="h-4 w-4 text-foreground/50" />
            Settings (Admin only)
          </div>
        ) : (
          <div
            className="flex items-center justify-center rounded-2xl px-2 py-2.5 text-sm text-muted-foreground/60 opacity-70"
            title="Settings (Admin only)"
          >
            <Settings className="h-4 w-4 text-foreground/50" />
          </div>
        )}
      </nav>

      <div className={cn("mt-auto space-y-2", expanded ? "p-4" : "p-3")}>
        <form action={logoutAction}>
          <Button
            variant="outline"
            className={cn(
              "w-full web3-btn-outline web3-ring",
              expanded ? "justify-between" : "justify-center rounded-2xl p-0 h-10"
            )}
            type="submit"
            title={!expanded ? "Logout" : undefined}
            aria-label="Logout"
          >
            {expanded ? (
              <>
                <span className="inline-flex items-center gap-2">
                  <LogOut className="h-4 w-4" />
                  Logout
                </span>
                <span className="h-2 w-2 rounded-full bg-white/25" />
              </>
            ) : (
              <LogOut className="h-4 w-4" />
            )}
          </Button>
        </form>

        <Button
          variant="ghost"
          className={cn(
            "w-full text-muted-foreground hover:text-foreground",
            expanded ? "justify-between" : "justify-center rounded-2xl p-0 h-10"
          )}
          asChild
          title={!expanded ? "Back to Home" : undefined}
          aria-label="Back to Home"
        >
          <Link href="/">
            {expanded ? (
              <>
                <span className="inline-flex items-center gap-2">
                  <Home className="h-4 w-4" />
                  Back to Home
                </span>
                <span className="text-[10px] font-mono tracking-widest text-foreground/45">
                  SYS▍
                </span>
              </>
            ) : (
              <Home className="h-4 w-4" />
            )}
          </Link>
        </Button>
      </div>
    </div>
  );

  return (
    <div
      className="relative z-10 min-h-screen"
      // ✅ content inset follows sidebar width (collapsed/peek/expanded)
      style={{ ["--sb" as any]: sidebarInset }}
    >
      {/* ✅ Desktop sidebar: FIXED => always follows scroll */}
      <aside
        className={cn(
          "hidden md:block fixed left-0 top-0 z-30",
          "h-screen",
          expandedUI ? "w-72" : "w-20",
          "transition-[width] duration-200 ease-out"
        )}
        onMouseEnter={() => {
          if (collapsed) setPeek(true);
        }}
        onMouseLeave={() => {
          if (!orgMenuOpen) setPeek(false);
        }}
      >
        {/* spacing like before */}
        <div className="h-full p-4">
          <div className="h-[calc(100vh-2rem)]">
            <SidebarContent expanded={expandedUI} />
          </div>
        </div>
      </aside>

      {/* Mobile top bar + drawer */}
      <div className="md:hidden fixed left-0 right-0 top-0 z-30 border-b border-white/10 bg-background/25 backdrop-blur-xl">
        <div className="flex items-center justify-between px-4 py-3">
          <Button
            variant="outline"
            className="web3-btn-outline web3-ring"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-4 w-4" />
          </Button>

          <div className="text-sm text-muted-foreground truncate">
            Org: <span className="text-foreground font-medium">{orgName}</span>
          </div>

          <div className="web3-chip">MVP.4</div>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              className="absolute left-3 top-3 bottom-3 w-[86%] max-w-sm overflow-hidden rounded-3xl border border-white/10 bg-background/90 shadow-2xl"
              initial={{ x: -18, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -10, opacity: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <div className="text-sm font-semibold">Navigation</div>
                <Button
                  variant="outline"
                  className="web3-btn-outline web3-ring"
                  onClick={() => setMobileOpen(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="h-[calc(100%-52px)]">
                <SidebarContent expanded />
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ✅ Main content: padded left on desktop so it never goes under fixed sidebar */}
      <div className="min-h-screen md:pl-[var(--sb)] transition-[padding] duration-200 ease-out">
        <header className="hidden md:block sticky top-0 z-20 border-b border-white/10 bg-background/25 backdrop-blur-xl">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="text-sm text-muted-foreground">
              Org: <span className="text-foreground font-medium">{orgName}</span>
            </div>
            <div className="web3-chip">MVP.4</div>
          </div>
        </header>

        <main className="px-4 pb-6 pt-20 md:px-6 md:py-6">{children}</main>
      </div>
    </div>
  );
}
