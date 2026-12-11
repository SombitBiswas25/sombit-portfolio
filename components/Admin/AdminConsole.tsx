"use client";

import React, { useEffect, useState } from "react";
import {
  Save,
  RotateCcw,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Upload,
} from "lucide-react";
import {
  portfolioData,
  SkillLevel,
  TimelineEntry,
  WorkExperienceEntry,
} from "@/data/portfolio";
import { ProjectItem, projectsData } from "@/data/projects";
import {
  PortfolioState,
  usePortfolioData,
} from "@/components/Providers/PortfolioDataProvider";
import { AdminShell } from "./AdminShell";
import { uploadImageFile } from "@/lib/uploadImage";

type AdminTab =
  | "cover"
  | "author"
  | "journey"
  | "experience"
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
  { id: "experience", label: "III. Experience" },
  { id: "skills", label: "IV. Skills" },
  { id: "projects", label: "V. Projects" },
  { id: "services", label: "VI. Services" },
  { id: "teaching", label: "VII. Teaching" },
  { id: "beyond", label: "VIII. Beyond" },
  { id: "contact", label: "Contact" },
  { id: "security", label: "Security" },
];

export function AdminConsole() {
  const { portfolio, projects, refreshData } = usePortfolioData();

  const [activeTab, setActiveTab] = useState<AdminTab>("cover");
  const [draftPortfolio, setDraftPortfolio] = useState<PortfolioState>(portfolio);
  const [draftProjects, setDraftProjects] = useState<ProjectItem[]>(projects);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [newPwConfirm, setNewPwConfirm] = useState("");

  useEffect(() => {
    setDraftPortfolio(portfolio);
  }, [portfolio]);

  useEffect(() => {
    setDraftProjects(projects);
  }, [projects]);

  const handleSaveChanges = async (csrfToken: string) => {
    setSaveNotice(null);
    setSaving(true);
    try {
      const res = await fetch("/api/portfolio.php", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrfToken,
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

  const handleResetDefaults = async (csrfToken: string) => {
    setConfirmResetOpen(false);
    setSaveNotice(null);
    setSaving(true);
    try {
      const res = await fetch("/api/portfolio.php?action=reset", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "X-CSRF-Token": csrfToken,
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

  const handleChangePassword = async (
    e: React.FormEvent,
    csrfToken: string,
    setCsrfToken: (token: string) => void
  ) => {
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
          "X-CSRF-Token": csrfToken,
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
      if (data.csrfToken) {
        setCsrfToken(data.csrfToken);
      }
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

  return (
    <AdminShell activePath="/admin" pageTitle="PORTFOLIO & ARCHIVE MANAGEMENT">
      {(auth, setCsrfToken) => {
        const csrfToken = auth.csrfToken || "";
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-fell italic text-sm text-parchment/80">
                Editing Volume I — The Story of Sombit
              </p>
              <button
                type="button"
                onClick={() => void handleSaveChanges(csrfToken)}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded border border-antique-gold bg-antique-leather text-vintage-cream hover:bg-[#5c3d29] text-xs font-chapter tracking-[0.14em] disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5 text-antique-gold" />
                <span>{saving ? "SAVING..." : "SAVE & PUBLISH PORTFOLIO"}</span>
              </button>
            </div>

            {saveNotice && (
              <div
                role="status"
                className={`flex items-center gap-2 p-3 rounded border text-sm font-ui ${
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

            <nav
              aria-label="Manuscript Sections"
              className="flex flex-wrap gap-1.5 border-b border-antique-gold/25 pb-3"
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
                  csrfToken={csrfToken}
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
                  csrfToken={csrfToken}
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

          {activeTab === "experience" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-faded-sepia/40 pb-2">
                <h2 className="font-chapter text-lg tracking-[0.14em]">
                  CHAPTER III — WORK EXPERIENCE
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraftPortfolio({
                      ...draftPortfolio,
                      workExperience: [
                        ...(draftPortfolio.workExperience || []),
                        {
                          id: `exp-${Date.now()}`,
                          role: "New Role Title",
                          company: "Organization / Studio",
                          location: "[Editable Location]",
                          employmentType: "Full-Time",
                          period: "[Editable Period]",
                          summary: "Describe your core responsibilities and scope.",
                          highlights: ["Key achievement or delivered system."],
                          technologies: ["Next.js", "TypeScript"],
                          marginalia: "Margin note.",
                        } satisfies WorkExperienceEntry,
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-antique-leather bg-antique-leather text-vintage-cream text-xs font-ui"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Experience</span>
                </button>
              </div>

              <div className="space-y-4">
                {(draftPortfolio.workExperience || []).map((item, idx) => (
                  <div
                    key={item.id}
                    className="p-4 border border-faded-sepia/50 bg-old-paper/25 rounded-sm space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-chapter text-xs text-antique-leather">
                        EXPERIENCE #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftPortfolio({
                            ...draftPortfolio,
                            workExperience: (
                              draftPortfolio.workExperience || []
                            ).filter((_, i) => i !== idx),
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs text-[#7C3427] hover:underline font-ui"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Field
                        label="Role / Position"
                        value={item.role}
                        onChange={(v) => {
                          const next = [...(draftPortfolio.workExperience || [])];
                          next[idx] = { ...item, role: v };
                          setDraftPortfolio({
                            ...draftPortfolio,
                            workExperience: next,
                          });
                        }}
                      />
                      <Field
                        label="Company / Studio"
                        value={item.company}
                        onChange={(v) => {
                          const next = [...(draftPortfolio.workExperience || [])];
                          next[idx] = { ...item, company: v };
                          setDraftPortfolio({
                            ...draftPortfolio,
                            workExperience: next,
                          });
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <Field
                        label="Period"
                        value={item.period}
                        onChange={(v) => {
                          const next = [...(draftPortfolio.workExperience || [])];
                          next[idx] = { ...item, period: v };
                          setDraftPortfolio({
                            ...draftPortfolio,
                            workExperience: next,
                          });
                        }}
                      />
                      <Field
                        label="Employment Type"
                        value={item.employmentType}
                        onChange={(v) => {
                          const next = [...(draftPortfolio.workExperience || [])];
                          next[idx] = { ...item, employmentType: v };
                          setDraftPortfolio({
                            ...draftPortfolio,
                            workExperience: next,
                          });
                        }}
                      />
                      <Field
                        label="Location"
                        value={item.location}
                        onChange={(v) => {
                          const next = [...(draftPortfolio.workExperience || [])];
                          next[idx] = { ...item, location: v };
                          setDraftPortfolio({
                            ...draftPortfolio,
                            workExperience: next,
                          });
                        }}
                      />
                    </div>

                    <TextAreaField
                      label="Role Summary"
                      rows={2}
                      value={item.summary}
                      onChange={(v) => {
                        const next = [...(draftPortfolio.workExperience || [])];
                        next[idx] = { ...item, summary: v };
                        setDraftPortfolio({
                          ...draftPortfolio,
                          workExperience: next,
                        });
                      }}
                    />

                    <TextAreaField
                      label="Key Highlights (one per line)"
                      rows={3}
                      value={item.highlights.join("\n")}
                      onChange={(v) => {
                        const next = [...(draftPortfolio.workExperience || [])];
                        next[idx] = {
                          ...item,
                          highlights: v
                            .split("\n")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        };
                        setDraftPortfolio({
                          ...draftPortfolio,
                          workExperience: next,
                        });
                      }}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Field
                        label="Technologies (comma-separated)"
                        value={item.technologies.join(", ")}
                        onChange={(v) => {
                          const next = [...(draftPortfolio.workExperience || [])];
                          next[idx] = {
                            ...item,
                            technologies: v
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          };
                          setDraftPortfolio({
                            ...draftPortfolio,
                            workExperience: next,
                          });
                        }}
                      />
                      <Field
                        label="Marginalia"
                        value={item.marginalia}
                        onChange={(v) => {
                          const next = [...(draftPortfolio.workExperience || [])];
                          next[idx] = { ...item, marginalia: v };
                          setDraftPortfolio({
                            ...draftPortfolio,
                            workExperience: next,
                          });
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "skills" && (
            <div className="space-y-4">
              <h2 className="font-chapter text-lg tracking-[0.14em] border-b border-faded-sepia/40 pb-2">
                CHAPTER IV — TOOLS OF MY CRAFT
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
                CHAPTER V — WORKS AND CREATIONS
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
                      csrfToken={csrfToken}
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
                CHAPTER VI — SERVICES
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
                CHAPTER VII — THE ART OF TEACHING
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
                CHAPTER VIII — BEYOND THE PAGES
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
                  onSubmit={(e) =>
                    void handleChangePassword(e, csrfToken, setCsrfToken)
                  }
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
                      onClick={() => void handleResetDefaults(csrfToken)}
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
        );
      }}
    </AdminShell>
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
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    setUploadProgress(0);
    try {
      const data = await uploadImageFile(
        file,
        {
          csrfToken,
          onProgress: setUploadProgress,
        },
        "Image upload failed."
      );
      onUploaded(data.url);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
      setUploadProgress(0);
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
            <span>
              {uploading
                ? uploadProgress > 0 && uploadProgress < 100
                  ? `UPLOADING ${uploadProgress}%...`
                  : "UPLOADING..."
                : "UPLOAD IMAGE"}
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              disabled={uploading}
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
          <p className="font-ui text-[10px] text-muted-brown">
            PNG, JPG, or WebP · No size limit
          </p>
        </div>
      </div>
    </div>
  );
}
