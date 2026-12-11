"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Lock,
  LogOut,
  ExternalLink,
  BookOpen,
  LayoutDashboard,
  FileText,
  FileEdit,
  FilePlus2,
  FolderTree,
  Tags,
  Image as ImageIcon,
  Settings,
  AlertCircle,
} from "lucide-react";

export interface AdminAuthState {
  loading: boolean;
  initialized: boolean;
  authenticated: boolean;
  username: string | null;
  csrfToken: string | null;
}

interface AdminShellProps {
  activePath: string;
  pageTitle: string;
  headerActions?: React.ReactNode;
  children: (auth: AdminAuthState, setCsrfToken: (token: string) => void) => React.ReactNode;
}

export function AdminShell({
  activePath,
  pageTitle,
  headerActions,
  children,
}: AdminShellProps) {
  const [authStatus, setAuthStatus] = useState<AdminAuthState>({
    loading: true,
    initialized: false,
    authenticated: false,
    username: null,
    csrfToken: null,
  });

  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [confirmPasswordInput, setConfirmPasswordInput] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");

  const loadStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/admin.php?action=status", {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
        headers: { Accept: "application/json" },
      });
      const ct = res.headers.get("content-type") || "";
      if (!ct.includes("application/json")) {
        throw new Error(
          "Admin PHP API is unreachable. Ensure PHP 8.2 is serving /api/admin.php."
        );
      }
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Unable to verify admin status.");
      }
      setAuthStatus({
        loading: false,
        initialized: Boolean(data.initialized),
        authenticated: Boolean(data.authenticated),
        username: data.username || null,
        csrfToken: data.csrfToken || null,
      });
    } catch (err) {
      setAuthStatus((prev) => ({ ...prev, loading: false }));
      setAuthError(
        err instanceof Error ? err.message : "Could not reach admin endpoint."
      );
    }
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (usernameInput.trim().length < 3) {
      setAuthError("Username must be at least 3 characters.");
      return;
    }
    if (passwordInput.length < 12) {
      setAuthError("Passphrase must be at least 12 characters.");
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError("Passphrases do not match.");
      return;
    }

    setAuthBusy(true);
    try {
      const res = await fetch("/api/admin.php?action=setup", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: usernameInput.trim(),
          password: passwordInput,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Setup failed.");
      }
      setPasswordInput("");
      setConfirmPasswordInput("");
      setAuthStatus({
        loading: false,
        initialized: true,
        authenticated: true,
        username: data.username,
        csrfToken: data.csrfToken,
      });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Setup failed.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    try {
      const res = await fetch("/api/admin.php?action=login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: usernameInput.trim(),
          password: passwordInput,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Sign in failed.");
      }
      setPasswordInput("");
      setAuthStatus({
        loading: false,
        initialized: true,
        authenticated: true,
        username: data.username,
        csrfToken: data.csrfToken,
      });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin.php?action=logout", {
        method: "POST",
        credentials: "same-origin",
        headers: { "X-CSRF-Token": authStatus.csrfToken || "" },
      });
    } finally {
      window.location.href = "/admin";
    }
  };

  if (authStatus.loading) {
    return (
      <main className="min-h-screen bg-[#100D09] text-vintage-cream flex items-center justify-center p-6">
        <p className="font-chapter text-xs tracking-[0.25em] text-antique-gold uppercase">
          Verifying Archivist Seal...
        </p>
      </main>
    );
  }

  if (!authStatus.authenticated) {
    const isSetup = !authStatus.initialized;
    return (
      <main className="min-h-screen bg-[#100D09] text-dark-ink flex items-center justify-center p-4">
        <div className="w-full max-w-md parchment-page-surface border-2 border-antique-leather rounded-md shadow-book-open p-6 sm:p-8">
          <div className="text-center mb-5">
            <div className="w-12 h-12 rounded-full border border-antique-leather/70 bg-old-paper/50 flex items-center justify-center mx-auto mb-3">
              <Lock className="w-5 h-5 text-antique-leather" />
            </div>
            <p className="font-chapter text-[10px] tracking-[0.26em] text-muted-brown uppercase">
              The Story &amp; Chronicles of Sombit
            </p>
            <h1 className="font-chapter text-xl tracking-[0.14em] text-dark-ink mt-1">
              {isSetup ? "INITIALIZE ARCHIVIST ACCESS" : "ARCHIVIST SIGN IN"}
            </h1>
          </div>

          <form
            onSubmit={isSetup ? handleSetup : handleLogin}
            className="space-y-3.5"
          >
            <div>
              <label className="block font-chapter text-[10px] tracking-[0.16em] uppercase mb-1">
                Username
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="sombit"
                className="w-full px-3 py-2 rounded-sm border border-faded-sepia/60 bg-vintage-cream/80 text-dark-ink font-ui text-sm focus:outline-none focus:border-antique-leather"
              />
            </div>

            <div>
              <label className="block font-chapter text-[10px] tracking-[0.16em] uppercase mb-1">
                Passphrase {isSetup && "(min 12 chars)"}
              </label>
              <input
                type="password"
                required
                autoComplete={isSetup ? "new-password" : "current-password"}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3 py-2 rounded-sm border border-faded-sepia/60 bg-vintage-cream/80 text-dark-ink font-ui text-sm focus:outline-none focus:border-antique-leather"
              />
            </div>

            {isSetup && (
              <div>
                <label className="block font-chapter text-[10px] tracking-[0.16em] uppercase mb-1">
                  Confirm Passphrase
                </label>
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-3 py-2 rounded-sm border border-faded-sepia/60 bg-vintage-cream/80 text-dark-ink font-ui text-sm focus:outline-none focus:border-antique-leather"
                />
              </div>
            )}

            {authError && (
              <div
                role="alert"
                className="flex items-start gap-2 p-2.5 rounded-sm border border-[#7C3427]/60 bg-[#7C3427]/10 text-[#582118] text-xs font-body"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-2.5 rounded-sm border border-antique-leather bg-antique-leather text-vintage-cream hover:bg-deep-leather transition-colors font-chapter text-xs tracking-[0.2em] disabled:opacity-60"
            >
              {authBusy
                ? "PROCESSING..."
                : isSetup
                ? "CREATE ARCHIVIST KEY"
                : "UNLOCK MANUSCRIPT"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const navItems = [
    { href: "/admin", label: "Portfolio Book", icon: LayoutDashboard, match: "/admin" },
    { href: "/admin/blogs", label: "All Blogs", icon: FileText, match: "/admin/blogs" },
    { href: "/admin/blogs/drafts", label: "Drafts", icon: FileEdit, match: "/admin/blogs/drafts" },
    { href: "/admin/blogs/create", label: "Create New Blog", icon: FilePlus2, match: "/admin/blogs/create" },
    { href: "/admin/blogs?view=categories", label: "Categories", icon: FolderTree, match: "/admin/blogs?view=categories" },
    { href: "/admin/blogs?view=tags", label: "Tags", icon: Tags, match: "/admin/blogs?view=tags" },
    { href: "/admin/blogs?view=media", label: "Media Library", icon: ImageIcon, match: "/admin/blogs?view=media" },
    { href: "/admin/blogs?view=settings", label: "Blog Settings", icon: Settings, match: "/admin/blogs?view=settings" },
  ];

  return (
    <div className="min-h-screen bg-[#100D09] text-vintage-cream flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-antique-gold/30 bg-[#1a120b]/95 backdrop-blur px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-antique-gold shrink-0" />
            <div>
              <h1 className="font-chapter text-sm sm:text-base tracking-[0.16em] text-vintage-cream">
                {pageTitle}
              </h1>
              <p className="font-ui text-[11px] text-old-paper/80">
                Archivist: {authStatus.username}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-antique-gold/35 text-vintage-cream hover:border-antique-gold text-xs font-ui"
            >
              <ExternalLink className="w-3.5 h-3.5 text-antique-gold" />
              <span className="hidden sm:inline">Portfolio</span>
            </a>

            <a
              href="/blog"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-antique-gold/35 text-vintage-cream hover:border-antique-gold text-xs font-ui"
            >
              <ExternalLink className="w-3.5 h-3.5 text-antique-gold" />
              <span className="hidden sm:inline">Journal Book</span>
            </a>

            {headerActions}

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-faded-sepia/45 text-parchment/85 hover:text-vintage-cream text-xs font-ui"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-[230px_1fr] gap-5">
        {/* Unified Admin Sidebar */}
        <aside aria-label="Admin Navigation" className="space-y-4">
          <div className="rounded-md border border-antique-gold/25 bg-[#18110b] p-3 space-y-1">
            <p className="px-2 pb-1 font-chapter text-[9.5px] tracking-[0.22em] text-antique-gold/80 uppercase">
              Portfolio &amp; Dashboard
            </p>
            {navItems.slice(0, 1).map((item) => {
              const Icon = item.icon;
              const isActive = activePath === item.match;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-2.5 py-2 rounded-sm text-xs font-ui transition-colors ${
                    isActive
                      ? "bg-antique-gold text-dark-ink font-semibold"
                      : "text-parchment/85 hover:bg-antique-leather/50"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <p className="px-2 pt-3 pb-1 font-chapter text-[9.5px] tracking-[0.22em] text-antique-gold/80 uppercase border-t border-antique-gold/15 mt-2">
              Blog Management
            </p>
            {navItems.slice(1).map((item) => {
              const Icon = item.icon;
              const isActive = activePath === item.match;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-2.5 py-2 rounded-sm text-xs font-ui transition-colors ${
                    isActive
                      ? "bg-antique-gold text-dark-ink font-semibold"
                      : "text-parchment/85 hover:bg-antique-leather/50"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-w-0">
          {children(authStatus, (token) =>
            setAuthStatus((prev) => ({ ...prev, csrfToken: token }))
          )}
        </div>
      </div>
    </div>
  );
}
