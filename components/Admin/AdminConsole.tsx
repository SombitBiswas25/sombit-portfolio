"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Lock,
  Save,
  LogOut,
  RotateCcw,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  ExternalLink,
  BookOpen,
  Upload,
} from "lucide-react";
import { portfolioData, SkillLevel, TimelineEntry } from "@/data/portfolio";
import { ProjectItem, projectsData } from "@/data/projects";
import {
  PortfolioState,
  usePortfolioData,
} from "@/components/Providers/PortfolioDataProvider";

type AdminTab =
  | "cover"
  | "author"
  | "journey"
  | "skills"
  | "projects"
  | "services"
  | "teaching"
  | "beyond"
  | "contact"
  | "security";

const TABS: { id: AdminTab; label: string }[] = [
  { id: "cover", label: "Cover & Preface" },
  { id: "author", label: "I. Author" },
  { id: "journey", label: "II. Journey" },
  { id: "skills", label: "III. Skills" },
  { id: "projects", label: "IV. Projects" },
  { id: "services", label: "V. Services" },
  { id: "teaching", label: "VI. Teaching" },
  { id: "beyond", label: "VII. Beyond" },
  { id: "contact", label: "Contact" },
  { id: "security", label: "Security" },
];

export function AdminConsole() {
  const { portfolio, projects, refreshData } = usePortfolioData();

  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    initialized: boolean;
    authenticated: boolean;
    username: string | null;
    csrfToken: string | null;
  }>({
    loading: true,
    initialized: false,
    authenticated: false,
    username: null,
    csrfToken: null,
  });

  // Login / Setup form state
  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [confirmPasswordInput, setConfirmPasswordInput] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  // Editor state
  const [activeTab, setActiveTab] = useState<AdminTab>("cover");
  const [draftPortfolio, setDraftPortfolio] = useState<PortfolioState>(portfolio);
  const [draftProjects, setDraftProjects] = useState<ProjectItem[]>(projects);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // Change password state
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [newPwConfirm, setNewPwConfirm] = useState("");

  useEffect(() => {
    setDraftPortfolio(portfolio);
  }, [portfolio]);

  useEffect(() => {
    setDraftProjects(projects);
  }, [projects]);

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
          "Admin PHP API is unreachable here. Ensure PHP 8.2 is serving /api/admin.php."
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
      setAuthMessage({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Could not reach admin endpoint.",
      });
    }
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMessage(null);
    if (usernameInput.trim().length < 3) {
      setAuthMessage({
        type: "error",
        text: "Username must be at least 3 characters.",
      });
      return;
    }
    if (passwordInput.length < 12) {
      setAuthMessage({
        type: "error",
        text: "Passphrase must be at least 12 characters.",
      });
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthMessage({
        type: "error",
        text: "Passphrases do not match.",
      });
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
      await refreshData();
    } catch (err) {
      setAuthMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Setup failed.",
      });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMessage(null);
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
      await refreshData();
    } catch (err) {
      setAuthMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Sign in failed.",
      });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin.php?action=logout", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "X-CSRF-Token": authStatus.csrfToken || "",
        },
      });
    } finally {
      setDraftPortfolio(portfolioData);
      setDraftProjects(projectsData);
      window.location.href = "/admin";
    }
  };

  const handleSaveChanges = async () => {
    setSaveNotice(null);
    setSaving(true);
    try {
      const res = await fetch("/api/portfolio.php", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": authStatus.csrfToken || "",
        },
        body: JSON.stringify({
          portfolio: draftPortfolio,
          projects: draftProjects,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Unable to save changes.");
      }
      await refreshData();
      setSaveNotice({
        type: "success",
        text: data.message || "Manuscript saved and published live.",
      });
    } catch (err) {
      setSaveNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Save failed.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    setConfirmResetOpen(false);
    setSaveNotice(null);
    setSaving(true);
    try {
      const res = await fetch("/api/portfolio.php?action=reset", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "X-CSRF-Token": authStatus.csrfToken || "",
        },
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Unable to restore defaults.");
      }
      setDraftPortfolio(portfolioData);
      setDraftProjects(projectsData);
      await refreshData();
      setSaveNotice({
        type: "success",
        text: "Restored default manuscript archive.",
      });
    } catch (err) {
      setSaveNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Restore failed.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveNotice(null);
    if (newPw.length < 12) {
      setSaveNotice({
        type: "error",
        text: "New passphrase must be at least 12 characters.",
      });
      return;
    }
    if (newPw !== newPwConfirm) {
      setSaveNotice({
        type: "error",
        text: "New passphrases do not match.",
      });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin.php?action=change_password", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": authStatus.csrfToken || "",
        },
        body: JSON.stringify({
          currentPassword: currentPw,
          newPassword: newPw,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Could not update passphrase.");
      }
      setCurrentPw("");
      setNewPw("");
      setNewPwConfirm("");
      setAuthStatus((prev) => ({ ...prev, csrfToken: data.csrfToken }));
      setSaveNotice({
        type: "success",
        text: data.message || "Passphrase updated.",
      });
    } catch (err) {
      setSaveNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Password update failed.",
      });
    } finally {
      setSaving(false);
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
              The Story of Sombit
            </p>
            <h1 className="font-chapter text-xl tracking-[0.14em] text-dark-ink mt-1">
              {isSetup ? "INITIALIZE ARCHIVIST ACCESS" : "ARCHIVIST SIGN IN"}
            </h1>
            <p className="font-fell italic text-xs text-muted-brown mt-1">
              {isSetup
                ? "Create your private admin credentials (stored securely with Argon2id)."
                : "Enter your credentials to edit the live manuscript."}
            </p>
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

            {authMessage && (
              <div
                role="alert"
                className={`flex items-start gap-2 p-2.5 rounded-sm border text-xs font-body ${
                  authMessage.type === "error"
                    ? "border-[#7C3427]/60 bg-[#7C3427]/10 text-[#582118]"
                    : "border-antique-leather/50 bg-antique-gold/20 text-dark-ink"
                }`}
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authMessage.text}</span>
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

  return (
    <main className="min-h-screen bg-[#100D09] text-vintage-cream pb-16">
      {/* Top Archivist Header */}
      <header className="sticky top-0 z-30 border-b border-antique-gold/30 bg-[#1a120b]/95 backdrop-blur px-4 sm:px-8 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-antique-gold" />
            <div>
              <h1 className="font-chapter text-sm sm:text-base tracking-[0.18em] text-vintage-cream">
                MANUSCRIPT ARCHIVIST PANEL
              </h1>
              <p className="font-ui text-[11px] text-old-paper/80">
                Signed in as {authStatus.username}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-antique-gold/35 text-vintage-cream hover:border-antique-gold text-xs font-ui"
            >
              <ExternalLink className="w-3.5 h-3.5 text-antique-gold" />
              <span>View Book</span>
            </a>

            <button
              type="button"
              onClick={handleSaveChanges}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border border-antique-gold bg-antique-leather text-vintage-cream hover:bg-[#5c3d29] text-xs font-chapter tracking-[0.14em] disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5 text-antique-gold" />
              <span>{saving ? "SAVING..." : "SAVE & PUBLISH"}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-faded-sepia/45 text-parchment/85 hover:text-vintage-cream text-xs font-ui"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-8 mt-6">
        {saveNotice && (
          <div
            role="status"
            className={`mb-4 flex items-center gap-2 p-3 rounded border text-sm font-ui ${
              saveNotice.type === "error"
                ? "border-red-400/50 bg-red-950/60 text-red-100"
                : "border-antique-gold/60 bg-antique-leather/60 text-vintage-cream"
            }`}
          >
            {saveNotice.type === "error" ? (
              <AlertCircle className="w-4 h-4 shrink-0 text-red-300" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-antique-gold" />
            )}
            <span>{saveNotice.text}</span>
          </div>
        )}

        {/* Section Tabs */}
        <nav
          aria-label="Manuscript Sections"
          className="flex flex-wrap gap-1.5 mb-5 border-b border-antique-gold/25 pb-3"
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-sm font-chapter text-[11px] tracking-[0.14em] transition-colors border ${
                activeTab === t.id
                  ? "bg-antique-gold text-dark-ink border-antique-gold font-semibold"
                  : "bg-[#1c130c] text-parchment/85 border-antique-gold/25 hover:border-antique-gold/60"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {/* Main Parchment Editor Card */}
        <section className="parchment-page-surface text-dark-ink border-2 border-antique-leather rounded-md p-5 sm:p-7 shadow-2xl space-y-5">
          {activeTab === "cover" && (
            <div className="space-y-4">
              <h2 className="font-chapter text-lg tracking-[0.14em] border-b border-faded-sepia/40 pb-2">
                COVER &amp; FRONT MATTER
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Book Title"
                  value={draftPortfolio.bookTitle}
                  onChange={(v) =>
                    setDraftPortfolio({ ...draftPortfolio, bookTitle: v })
                  }
                />
                <Field
                  label="Author Name (Cover)"
                  value={draftPortfolio.authorName}
                  onChange={(v) =>
                    setDraftPortfolio({ ...draftPortfolio, authorName: v })
                  }
                />
                <Field
                  label="Established Year (EST.)"
                  value={draftPortfolio.establishedYear}
                  onChange={(v) =>
                    setDraftPortfolio({ ...draftPortfolio, establishedYear: v })
                  }
                />
                <Field
                  label="Edition Note"
                  value={draftPortfolio.editionNote}
                  onChange={(v) =>
                    setDraftPortfolio({ ...draftPortfolio, editionNote: v })
                  }
                />
              </div>
              <Field
                label="Cover Subtitle"
                value={draftPortfolio.subtitle}
                onChange={(v) =>
                  setDraftPortfolio({ ...draftPortfolio, subtitle: v })
                }
              />
              <TextAreaField
                label="Inside Cover Dedication"
                rows={2}
                value={draftPortfolio.dedication}
                onChange={(v) =>
                  setDraftPortfolio({ ...draftPortfolio, dedication: v })
                }
              />
              <TextAreaField
                label="Preface Lead"
                rows={3}
                value={draftPortfolio.preface}
                onChange={(v) =>
                  setDraftPortfolio({ ...draftPortfolio, preface: v })
                }
              />
              <TextAreaField
                label="Preface Context"
                rows={3}
                value={draftPortfolio.prefaceContext}
                onChange={(v) =>
                  setDraftPortfolio({ ...draftPortfolio, prefaceContext: v })
                }
              />
            </div>
          )}

          {activeTab === "author" && (
            <div className="space-y-4">
              <h2 className="font-chapter text-lg tracking-[0.14em] border-b border-faded-sepia/40 pb-2">
                CHAPTER I — THE AUTHOR
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Field
                  label="Full Name"
                  value={draftPortfolio.author.name}
                  onChange={(v) =>
                    setDraftPortfolio({
                      ...draftPortfolio,
                      author: { ...draftPortfolio.author, name: v },
                    })
                  }
                />
                <ImageUploadField
                  label="Author Portrait Image"
                  value={draftPortfolio.author.portrait}
                  csrfToken={authStatus.csrfToken || ""}
                  previewClass="w-16 h-20 object-cover object-top"
                  onUploaded={(url) => {
                    setDraftPortfolio({
                      ...draftPortfolio,
                      author: { ...draftPortfolio.author, portrait: url },
                    });
                    setSaveNotice({
                      type: "success",
                      text: "Portrait uploaded. Click Save & Publish to update the live book.",
                    });
                  }}
                  onError={(msg) => setSaveNotice({ type: "error", text: msg })}
                />
                <ImageUploadField
                  label="Author Signature Image"
                  value={draftPortfolio.author.signature}
                  csrfToken={authStatus.csrfToken || ""}
                  previewClass="h-14 w-28 object-contain bg-vintage-cream/90 p-1"
                  onUploaded={(url) => {
                    setDraftPortfolio({
                      ...draftPortfolio,
                      author: { ...draftPortfolio.author, signature: url },
                    });
                    setSaveNotice({
                      type: "success",
                      text: "Signature uploaded. Click Save & Publish to update the live book.",
                    });
                  }}
                  onError={(msg) => setSaveNotice({ type: "error", text: msg })}
                />
              </div>
              <TextAreaField
                label="Identities (one per line)"
                rows={4}
                value={draftPortfolio.author.identities.join("\n")}
                onChange={(v) =>
                  setDraftPortfolio({
                    ...draftPortfolio,
                    author: {
                      ...draftPortfolio.author,
                      identities: v
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                  })
                }
              />
              <TextAreaField
                label="Introduction"
                rows={3}
                value={draftPortfolio.author.introduction}
                onChange={(v) =>
                  setDraftPortfolio({
                    ...draftPortfolio,
                    author: { ...draftPortfolio.author, introduction: v },
                  })
                }
              />
              <TextAreaField
                label="Biography"
                rows={3}
                value={draftPortfolio.author.biography}
                onChange={(v) =>
                  setDraftPortfolio({
                    ...draftPortfolio,
                    author: { ...draftPortfolio.author, biography: v },
                  })
                }
              />
              <TextAreaField
                label="Philosophy"
                rows={3}
                value={draftPortfolio.author.philosophy}
                onChange={(v) =>
                  setDraftPortfolio({
                    ...draftPortfolio,
                    author: { ...draftPortfolio.author, philosophy: v },
                  })
                }
              />
              <TextAreaField
                label="Interests (one per line)"
                rows={4}
                value={draftPortfolio.author.interests.join("\n")}
                onChange={(v) =>
                  setDraftPortfolio({
                    ...draftPortfolio,
                    author: {
                      ...draftPortfolio.author,
                      interests: v
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                  })
                }
              />
              <TextAreaField
                label="What Motivates Me"
                rows={2}
                value={draftPortfolio.author.motivation}
                onChange={(v) =>
                  setDraftPortfolio({
                    ...draftPortfolio,
                    author: { ...draftPortfolio.author, motivation: v },
                  })
                }
              />
              <Field
                label="Marginalia Note"
                value={draftPortfolio.author.marginaliaNote}
                onChange={(v) =>
                  setDraftPortfolio({
                    ...draftPortfolio,
                    author: { ...draftPortfolio.author, marginaliaNote: v },
                  })
                }
              />
            </div>
          )}

          {activeTab === "journey" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-faded-sepia/40 pb-2">
                <h2 className="font-chapter text-lg tracking-[0.14em]">
                  CHAPTER II — THE JOURNEY TIMELINE
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraftPortfolio({
                      ...draftPortfolio,
                      timeline: [
                        ...draftPortfolio.timeline,
                        {
                          id: `entry-${Date.now()}`,
                          dateLabel: "[Editable Date]",
                          category: "Creation",
                          title: "New Milestone",
                          subtitle: "Milestone Subtitle",
                          description: "Describe this milestone.",
                          marginalia: "Margin note.",
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-antique-leather bg-antique-leather text-vintage-cream text-xs font-ui"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Milestone</span>
                </button>
              </div>

              <div className="space-y-4">
                {draftPortfolio.timeline.map((item, idx) => (
                  <div
                    key={item.id}
                    className="p-4 border border-faded-sepia/50 bg-old-paper/25 rounded-sm space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-chapter text-xs text-antique-leather">
                        ENTRY #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftPortfolio({
                            ...draftPortfolio,
                            timeline: draftPortfolio.timeline.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs text-[#7C3427] hover:underline font-ui"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <Field
                        label="Date / Period"
                        value={item.dateLabel}
                        onChange={(v) => {
                          const next = [...draftPortfolio.timeline];
                          next[idx] = { ...item, dateLabel: v };
                          setDraftPortfolio({ ...draftPortfolio, timeline: next });
                        }}
                      />
                      <div>
                        <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                          Category
                        </label>
                        <select
                          value={item.category}
                          onChange={(e) => {
                            const next = [...draftPortfolio.timeline];
                            next[idx] = {
                              ...item,
                              category: e.target.value as TimelineEntry["category"],
                            };
                            setDraftPortfolio({
                              ...draftPortfolio,
                              timeline: next,
                            });
                          }}
                          className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/80 text-dark-ink font-ui text-xs"
                        >
                          <option value="Education">Education</option>
                          <option value="Craft">Craft</option>
                          <option value="Teaching">Teaching</option>
                          <option value="Creation">Creation</option>
                        </select>
                      </div>
                      <Field
                        label="Title"
                        value={item.title}
                        onChange={(v) => {
                          const next = [...draftPortfolio.timeline];
                          next[idx] = { ...item, title: v };
                          setDraftPortfolio({ ...draftPortfolio, timeline: next });
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Field
                        label="Subtitle"
                        value={item.subtitle}
                        onChange={(v) => {
                          const next = [...draftPortfolio.timeline];
                          next[idx] = { ...item, subtitle: v };
                          setDraftPortfolio({ ...draftPortfolio, timeline: next });
                        }}
                      />
                      <Field
                        label="Marginalia"
                        value={item.marginalia}
                        onChange={(v) => {
                          const next = [...draftPortfolio.timeline];
                          next[idx] = { ...item, marginalia: v };
                          setDraftPortfolio({ ...draftPortfolio, timeline: next });
                        }}
                      />
                    </div>

                    <TextAreaField
                      label="Description"
                      rows={2}
                      value={item.description}
                      onChange={(v) => {
                        const next = [...draftPortfolio.timeline];
                        next[idx] = { ...item, description: v };
                        setDraftPortfolio({ ...draftPortfolio, timeline: next });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "skills" && (
            <div className="space-y-4">
              <h2 className="font-chapter text-lg tracking-[0.14em] border-b border-faded-sepia/40 pb-2">
                CHAPTER III — TOOLS OF MY CRAFT
              </h2>
              {draftPortfolio.skills.map((cat, catIdx) => (
                <div
                  key={cat.id}
                  className="p-4 border border-faded-sepia/50 bg-old-paper/25 rounded-sm space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-heading font-bold text-base">
                      {cat.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        const nextCats = [...draftPortfolio.skills];
                        nextCats[catIdx] = {
                          ...cat,
                          items: [
                            ...cat.items,
                            {
                              name: "New Tool",
                              level: "WORKING KNOWLEDGE",
                              note: "Brief capability note",
                            },
                          ],
                        };
                        setDraftPortfolio({
                          ...draftPortfolio,
                          skills: nextCats,
                        });
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-sm border border-antique-leather bg-antique-leather text-vintage-cream text-[11px] font-ui"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Skill</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {cat.items.map((sk, skIdx) => (
                      <div
                        key={`${cat.id}-${skIdx}`}
                        className="grid grid-cols-1 md:grid-cols-12 gap-2 items-end bg-vintage-cream/40 p-2 rounded-sm border border-faded-sepia/30"
                      >
                        <div className="md:col-span-3">
                          <Field
                            label="Name"
                            value={sk.name}
                            onChange={(v) => {
                              const nextCats = [...draftPortfolio.skills];
                              const nextItems = [...cat.items];
                              nextItems[skIdx] = { ...sk, name: v };
                              nextCats[catIdx] = { ...cat, items: nextItems };
                              setDraftPortfolio({
                                ...draftPortfolio,
                                skills: nextCats,
                              });
                            }}
                          />
                        </div>
                        <div className="md:col-span-3">
                          <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                            Experience Label
                          </label>
                          <select
                            value={sk.level}
                            onChange={(e) => {
                              const nextCats = [...draftPortfolio.skills];
                              const nextItems = [...cat.items];
                              nextItems[skIdx] = {
                                ...sk,
                                level: e.target.value as SkillLevel,
                              };
                              nextCats[catIdx] = { ...cat, items: nextItems };
                              setDraftPortfolio({
                                ...draftPortfolio,
                                skills: nextCats,
                              });
                            }}
                            className="w-full px-2 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/80 text-dark-ink font-ui text-xs"
                          >
                            <option value="PRACTICAL EXPERIENCE">
                              PRACTICAL EXPERIENCE
                            </option>
                            <option value="WORKING KNOWLEDGE">
                              WORKING KNOWLEDGE
                            </option>
                            <option value="FAMILIAR WITH">FAMILIAR WITH</option>
                          </select>
                        </div>
                        <div className="md:col-span-5">
                          <Field
                            label="Note"
                            value={sk.note}
                            onChange={(v) => {
                              const nextCats = [...draftPortfolio.skills];
                              const nextItems = [...cat.items];
                              nextItems[skIdx] = { ...sk, note: v };
                              nextCats[catIdx] = { ...cat, items: nextItems };
                              setDraftPortfolio({
                                ...draftPortfolio,
                                skills: nextCats,
                              });
                            }}
                          />
                        </div>
                        <div className="md:col-span-1 flex justify-end pb-1">
                          <button
                            type="button"
                            onClick={() => {
                              const nextCats = [...draftPortfolio.skills];
                              nextCats[catIdx] = {
                                ...cat,
                                items: cat.items.filter((_, i) => i !== skIdx),
                              };
                              setDraftPortfolio({
                                ...draftPortfolio,
                                skills: nextCats,
                              });
                            }}
                            aria-label="Remove skill"
                            className="p-1.5 text-[#7C3427] hover:bg-[#7C3427]/10 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "projects" && (
            <div className="space-y-5">
              <h2 className="font-chapter text-lg tracking-[0.14em] border-b border-faded-sepia/40 pb-2">
                CHAPTER IV — WORKS AND CREATIONS
              </h2>
              {draftProjects.map((proj, pIdx) => (
                <div
                  key={proj.id}
                  className="p-4 border border-faded-sepia/55 bg-old-paper/25 rounded-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-chapter text-xs text-antique-leather font-semibold">
                      {proj.number} — {proj.title}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Field
                      label="Project Title"
                      value={proj.title}
                      onChange={(v) => {
                        const next = [...draftProjects];
                        next[pIdx] = { ...proj, title: v };
                        setDraftProjects(next);
                      }}
                    />
                    <Field
                      label="Subtitle"
                      value={proj.subtitle}
                      onChange={(v) => {
                        const next = [...draftProjects];
                        next[pIdx] = { ...proj, subtitle: v };
                        setDraftProjects(next);
                      }}
                    />
                    <ImageUploadField
                      label="Project Image / Screenshot"
                      value={proj.image}
                      csrfToken={authStatus.csrfToken || ""}
                      previewClass="w-28 h-16 object-cover object-top"
                      onUploaded={(url) => {
                        const next = [...draftProjects];
                        next[pIdx] = { ...proj, image: url };
                        setDraftProjects(next);
                        setSaveNotice({
                          type: "success",
                          text: `${proj.title} image uploaded. Click Save & Publish to update the live book.`,
                        });
                      }}
                      onError={(msg) =>
                        setSaveNotice({ type: "error", text: msg })
                      }
                    />
                    <Field
                      label="Sketch Annotation"
                      value={proj.sketchAnnotation}
                      onChange={(v) => {
                        const next = [...draftProjects];
                        next[pIdx] = { ...proj, sketchAnnotation: v };
                        setDraftProjects(next);
                      }}
                    />
                    <Field
                      label="Live URL (leave empty if not live)"
                      value={proj.liveUrl || ""}
                      onChange={(v) => {
                        const next = [...draftProjects];
                        next[pIdx] = { ...proj, liveUrl: v || undefined };
                        setDraftProjects(next);
                      }}
                    />
                    <Field
                      label="Live Label"
                      value={proj.liveLabel || ""}
                      onChange={(v) => {
                        const next = [...draftProjects];
                        next[pIdx] = { ...proj, liveLabel: v };
                        setDraftProjects(next);
                      }}
                    />
                    <Field
                      label="GitHub Repository URL (leave empty if private)"
                      value={proj.githubUrl || ""}
                      onChange={(v) => {
                        const next = [...draftProjects];
                        next[pIdx] = { ...proj, githubUrl: v || undefined };
                        setDraftProjects(next);
                      }}
                    />
                    <Field
                      label="GitHub Label"
                      value={proj.githubLabel || ""}
                      onChange={(v) => {
                        const next = [...draftProjects];
                        next[pIdx] = { ...proj, githubLabel: v };
                        setDraftProjects(next);
                      }}
                    />
                  </div>

                  <TextAreaField
                    label="Description"
                    rows={2}
                    value={proj.description}
                    onChange={(v) => {
                      const next = [...draftProjects];
                      next[pIdx] = { ...proj, description: v };
                      setDraftProjects(next);
                    }}
                  />
                  <Field
                    label="Editable Note (optional)"
                    value={proj.editableNote || ""}
                    onChange={(v) => {
                      const next = [...draftProjects];
                      next[pIdx] = { ...proj, editableNote: v || undefined };
                      setDraftProjects(next);
                    }}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Field
                      label="Technologies (comma-separated)"
                      value={proj.technologies.join(", ")}
                      onChange={(v) => {
                        const next = [...draftProjects];
                        next[pIdx] = {
                          ...proj,
                          technologies: v
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        };
                        setDraftProjects(next);
                      }}
                    />
                    <TextAreaField
                      label="Key Features (one per line)"
                      rows={3}
                      value={proj.features.join("\n")}
                      onChange={(v) => {
                        const next = [...draftProjects];
                        next[pIdx] = {
                          ...proj,
                          features: v
                            .split("\n")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        };
                        setDraftProjects(next);
                      }}
                    />
                  </div>

                  <TextAreaField
                    label="Craft Challenges"
                    rows={2}
                    value={proj.challenges}
                    onChange={(v) => {
                      const next = [...draftProjects];
                      next[pIdx] = { ...proj, challenges: v };
                      setDraftProjects(next);
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === "services" && (
            <div className="space-y-4">
              <h2 className="font-chapter text-lg tracking-[0.14em] border-b border-faded-sepia/40 pb-2">
                CHAPTER V — SERVICES
              </h2>
              {draftPortfolio.services.map((srv, idx) => (
                <div
                  key={srv.id}
                  className="p-3.5 border border-faded-sepia/45 bg-old-paper/20 rounded-sm space-y-2.5"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Field
                      label={`${srv.roman} Title`}
                      value={srv.title}
                      onChange={(v) => {
                        const next = [...draftPortfolio.services];
                        next[idx] = { ...srv, title: v };
                        setDraftPortfolio({ ...draftPortfolio, services: next });
                      }}
                    />
                    <Field
                      label="Craft Note"
                      value={srv.craftNote}
                      onChange={(v) => {
                        const next = [...draftPortfolio.services];
                        next[idx] = { ...srv, craftNote: v };
                        setDraftPortfolio({ ...draftPortfolio, services: next });
                      }}
                    />
                  </div>
                  <TextAreaField
                    label="Description"
                    rows={2}
                    value={srv.description}
                    onChange={(v) => {
                      const next = [...draftPortfolio.services];
                      next[idx] = { ...srv, description: v };
                      setDraftPortfolio({ ...draftPortfolio, services: next });
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === "teaching" && (
            <div className="space-y-4">
              <h2 className="font-chapter text-lg tracking-[0.14em] border-b border-faded-sepia/40 pb-2">
                CHAPTER VI — THE ART OF TEACHING
              </h2>
              <Field
                label="Signature Quote"
                value={draftPortfolio.teaching.quote}
                onChange={(v) =>
                  setDraftPortfolio({
                    ...draftPortfolio,
                    teaching: { ...draftPortfolio.teaching, quote: v },
                  })
                }
              />
              <TextAreaField
                label="Teaching Philosophy"
                rows={3}
                value={draftPortfolio.teaching.philosophy}
                onChange={(v) =>
                  setDraftPortfolio({
                    ...draftPortfolio,
                    teaching: { ...draftPortfolio.teaching, philosophy: v },
                  })
                }
              />
              <Field
                label="Scholar's Margin Note"
                value={draftPortfolio.teaching.journalNote}
                onChange={(v) =>
                  setDraftPortfolio({
                    ...draftPortfolio,
                    teaching: { ...draftPortfolio.teaching, journalNote: v },
                  })
                }
              />
              <div className="space-y-3">
                {draftPortfolio.teaching.pillars.map((pil, idx) => (
                  <div
                    key={idx}
                    className="p-3 border border-faded-sepia/45 bg-old-paper/20 rounded-sm space-y-2"
                  >
                    <Field
                      label={`Pillar ${idx + 1} Title`}
                      value={pil.title}
                      onChange={(v) => {
                        const next = [...draftPortfolio.teaching.pillars];
                        next[idx] = { ...pil, title: v };
                        setDraftPortfolio({
                          ...draftPortfolio,
                          teaching: {
                            ...draftPortfolio.teaching,
                            pillars: next,
                          },
                        });
                      }}
                    />
                    <TextAreaField
                      label={`Pillar ${idx + 1} Text`}
                      rows={2}
                      value={pil.text}
                      onChange={(v) => {
                        const next = [...draftPortfolio.teaching.pillars];
                        next[idx] = { ...pil, text: v };
                        setDraftPortfolio({
                          ...draftPortfolio,
                          teaching: {
                            ...draftPortfolio.teaching,
                            pillars: next,
                          },
                        });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "beyond" && (
            <div className="space-y-4">
              <h2 className="font-chapter text-lg tracking-[0.14em] border-b border-faded-sepia/40 pb-2">
                CHAPTER VII — BEYOND THE PAGES
              </h2>
              <TextAreaField
                label="Epigraph"
                rows={2}
                value={draftPortfolio.beyondPages.epigraph}
                onChange={(v) =>
                  setDraftPortfolio({
                    ...draftPortfolio,
                    beyondPages: { ...draftPortfolio.beyondPages, epigraph: v },
                  })
                }
              />
              {draftPortfolio.beyondPages.entries.map((ent, idx) => (
                <div
                  key={idx}
                  className="p-3 border border-faded-sepia/45 bg-old-paper/20 rounded-sm space-y-2"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Field
                      label="Heading"
                      value={ent.heading}
                      onChange={(v) => {
                        const next = [...draftPortfolio.beyondPages.entries];
                        next[idx] = { ...ent, heading: v };
                        setDraftPortfolio({
                          ...draftPortfolio,
                          beyondPages: {
                            ...draftPortfolio.beyondPages,
                            entries: next,
                          },
                        });
                      }}
                    />
                    <Field
                      label="Tag"
                      value={ent.editableTag}
                      onChange={(v) => {
                        const next = [...draftPortfolio.beyondPages.entries];
                        next[idx] = { ...ent, editableTag: v };
                        setDraftPortfolio({
                          ...draftPortfolio,
                          beyondPages: {
                            ...draftPortfolio.beyondPages,
                            entries: next,
                          },
                        });
                      }}
                    />
                  </div>
                  <TextAreaField
                    label="Reflection"
                    rows={2}
                    value={ent.body}
                    onChange={(v) => {
                      const next = [...draftPortfolio.beyondPages.entries];
                      next[idx] = { ...ent, body: v };
                      setDraftPortfolio({
                        ...draftPortfolio,
                        beyondPages: {
                          ...draftPortfolio.beyondPages,
                          entries: next,
                        },
                      });
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === "contact" && (
            <div className="space-y-4">
              <h2 className="font-chapter text-lg tracking-[0.14em] border-b border-faded-sepia/40 pb-2">
                FINAL CHAPTER — CONTACT &amp; LINKS
              </h2>
              <Field
                label="Headline"
                value={draftPortfolio.contact.headline}
                onChange={(v) =>
                  setDraftPortfolio({
                    ...draftPortfolio,
                    contact: { ...draftPortfolio.contact, headline: v },
                  })
                }
              />
              <Field
                label="Subheadline"
                value={draftPortfolio.contact.subheadline}
                onChange={(v) =>
                  setDraftPortfolio({
                    ...draftPortfolio,
                    contact: { ...draftPortfolio.contact, subheadline: v },
                  })
                }
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Email Address"
                  value={draftPortfolio.contact.email}
                  onChange={(v) =>
                    setDraftPortfolio({
                      ...draftPortfolio,
                      contact: { ...draftPortfolio.contact, email: v },
                    })
                  }
                />
                <Field
                  label="Phone Number"
                  value={draftPortfolio.contact.phone || ""}
                  onChange={(v) =>
                    setDraftPortfolio({
                      ...draftPortfolio,
                      contact: { ...draftPortfolio.contact, phone: v },
                    })
                  }
                />
                <Field
                  label="Website URL"
                  value={draftPortfolio.contact.website}
                  onChange={(v) =>
                    setDraftPortfolio({
                      ...draftPortfolio,
                      contact: { ...draftPortfolio.contact, website: v },
                    })
                  }
                />
                <Field
                  label="GitHub URL"
                  value={draftPortfolio.contact.github}
                  onChange={(v) =>
                    setDraftPortfolio({
                      ...draftPortfolio,
                      contact: { ...draftPortfolio.contact, github: v },
                    })
                  }
                />
                <Field
                  label="LinkedIn Profile URL"
                  value={draftPortfolio.contact.linkedin}
                  onChange={(v) =>
                    setDraftPortfolio({
                      ...draftPortfolio,
                      contact: { ...draftPortfolio.contact, linkedin: v },
                    })
                  }
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Closing Quote"
                  value={draftPortfolio.contact.closingQuote}
                  onChange={(v) =>
                    setDraftPortfolio({
                      ...draftPortfolio,
                      contact: { ...draftPortfolio.contact, closingQuote: v },
                    })
                  }
                />
                <Field
                  label="Signature Name"
                  value={draftPortfolio.contact.signatureName}
                  onChange={(v) =>
                    setDraftPortfolio({
                      ...draftPortfolio,
                      contact: { ...draftPortfolio.contact, signatureName: v },
                    })
                  }
                />
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-chapter text-lg tracking-[0.14em] border-b border-faded-sepia/40 pb-2 flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-antique-leather" />
                  <span>CHANGE ARCHIVIST PASSPHRASE</span>
                </h2>
                <form
                  onSubmit={handleChangePassword}
                  className="mt-4 max-w-md space-y-3"
                >
                  <Field
                    label="Current Passphrase"
                    type="password"
                    value={currentPw}
                    onChange={setCurrentPw}
                  />
                  <Field
                    label="New Passphrase (min 12 chars)"
                    type="password"
                    value={newPw}
                    onChange={setNewPw}
                  />
                  <Field
                    label="Confirm New Passphrase"
                    type="password"
                    value={newPwConfirm}
                    onChange={setNewPwConfirm}
                  />
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 rounded-sm border border-antique-leather bg-antique-leather text-vintage-cream font-chapter text-xs tracking-[0.16em]"
                  >
                    UPDATE PASSPHRASE
                  </button>
                </form>
              </div>

              <div className="pt-4 border-t border-faded-sepia/40">
                <h3 className="font-chapter text-sm tracking-[0.16em] text-[#582118] uppercase">
                  Restore Default Manuscript
                </h3>
                <p className="font-body text-xs text-muted-brown mt-1 mb-3">
                  Clears saved overrides and restores the original built-in
                  manuscript data.
                </p>

                {!confirmResetOpen ? (
                  <button
                    type="button"
                    onClick={() => setConfirmResetOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#7C3427] text-[#582118] hover:bg-[#7C3427]/10 font-chapter text-xs tracking-[0.14em]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>RESTORE DEFAULTS</span>
                  </button>
                ) : (
                  <div className="p-3 border border-[#7C3427] bg-[#7C3427]/10 rounded-sm flex flex-wrap items-center gap-3">
                    <span className="font-body text-xs text-[#582118]">
                      Confirm discarding all custom edits?
                    </span>
                    <button
                      type="button"
                      onClick={handleResetDefaults}
                      className="px-3 py-1 rounded-sm bg-[#7C3427] text-vintage-cream font-ui text-xs"
                    >
                      Yes, Restore
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetOpen(false)}
                      className="px-3 py-1 rounded-sm border border-faded-sepia/60 text-dark-ink font-ui text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="block font-chapter text-[10px] tracking-[0.14em] text-dark-ink/85 uppercase mb-1">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/75 text-dark-ink font-ui text-xs focus:outline-none focus:border-antique-leather"
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  rows?: number;
}) {
  return (
    <div>
      <label className="block font-chapter text-[10px] tracking-[0.14em] text-dark-ink/85 uppercase mb-1">
        {label}
      </label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/75 text-dark-ink font-ui text-xs focus:outline-none focus:border-antique-leather"
      />
    </div>
  );
}

function ImageUploadField({
  label,
  value,
  csrfToken,
  previewClass = "w-20 h-20 object-cover",
  onUploaded,
  onError,
}: {
  label: string;
  value: string;
  csrfToken: string;
  previewClass?: string;
  onUploaded: (url: string) => void;
  onError: (msg: string) => void;
}) {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const allowed = ["image/png", "image/jpeg", "image/webp"];
    if (!allowed.includes(file.type)) {
      onError("Only PNG, JPG, and WebP images are permitted.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      onError("Image must be 3 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload.php", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "X-CSRF-Token": csrfToken,
        },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok || !data.url) {
        throw new Error(data.error || "Image upload failed.");
      }
      onUploaded(data.url);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <span className="block font-chapter text-[10px] tracking-[0.14em] text-dark-ink/85 uppercase mb-1">
        {label}
      </span>
      <div className="flex items-center gap-3 p-2 rounded-sm border border-faded-sepia/60 bg-vintage-cream/70">
        {value ? (
          <img
            src={value}
            alt={label}
            className={`rounded-sm border border-faded-sepia/50 shrink-0 ${previewClass}`}
          />
        ) : (
          <div className="w-16 h-16 rounded-sm border border-dashed border-faded-sepia/50 flex items-center justify-center text-[10px] text-muted-brown shrink-0">
            No image
          </div>
        )}
        <div className="flex-1 min-w-0 space-y-1">
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-antique-leather bg-antique-leather text-vintage-cream hover:bg-deep-leather cursor-pointer font-chapter text-[10px] tracking-[0.12em] transition-colors">
            <Upload className="w-3 h-3 text-antique-gold" />
            <span>{uploading ? "UPLOADING..." : "UPLOAD IMAGE"}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              disabled={uploading}
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
          <p className="font-ui text-[10px] text-muted-brown">
            PNG, JPG, or WebP · Max 3 MB
          </p>
        </div>
      </div>
    </div>
  );
}
