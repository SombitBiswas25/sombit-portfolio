"use client";

import React, { useState } from "react";
import { Mail, Phone, Globe, Send, CheckCircle2, AlertCircle } from "lucide-react";
import { GitHubMark, LinkedInMark } from "@/components/UI/AntiqueDecoration";
import { usePortfolioData } from "@/components/Providers/PortfolioDataProvider";
import { VintageDivider } from "@/components/UI/VintageDivider";
import { WaxSeal } from "@/components/UI/AntiqueDecoration";

export function ContactChapterLeft() {
  const { portfolio: portfolioData } = usePortfolioData();
  const { contact } = portfolioData;

  return (
    <div className="h-full flex flex-col justify-between py-1">
      <div>
        <div className="text-center">
          <p className="font-chapter text-[10px] tracking-[0.26em] text-muted-brown uppercase">
            Final Chapter · The Next Chapter Begins
          </p>
          <h2 className="font-chapter text-base sm:text-lg tracking-[0.11em] text-dark-ink mt-0.5 leading-snug">
            {contact.headline}
          </h2>
          <VintageDivider variant="ornate" />
        </div>

        <div className="text-center mt-2">
          <p className="font-heading font-bold text-lg tracking-[0.18em] text-antique-leather">
            {contact.signatureName}
          </p>
          <p className="font-fell italic text-xs sm:text-sm text-dark-ink/85 mt-0.5">
            {contact.subheadline}
          </p>
        </div>

        {/* Correspondence Ledger */}
        <div className="mt-4 space-y-2 border border-faded-sepia/45 bg-old-paper/25 p-3 rounded-sm">
          <p className="font-chapter text-[9.5px] tracking-[0.22em] text-muted-brown uppercase border-b border-faded-sepia/25 pb-1">
            Channels of Correspondence
          </p>

          <a
            href={`mailto:${contact.email}`}
            className="flex items-center gap-2.5 py-1 text-xs font-body text-dark-ink hover:text-antique-leather transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-antique-leather shrink-0" />
            <span className="truncate">{contact.email}</span>
          </a>

          {contact.phone && !contact.phone.startsWith("[") ? (
            <a
              href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}
              className="flex items-center gap-2.5 py-1 text-xs font-body text-dark-ink hover:text-antique-leather transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-antique-leather shrink-0" />
              <span className="truncate">{contact.phone}</span>
            </a>
          ) : (
            <div className="flex items-center gap-2.5 py-1 text-xs font-body text-muted-brown">
              <Phone className="w-3.5 h-3.5 text-faded-sepia shrink-0" />
              <span>Phone: {contact.phone || "[ADD PHONE NUMBER]"}</span>
            </div>
          )}

          <a
            href={contact.website}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 py-1 text-xs font-body text-dark-ink hover:text-antique-leather transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-antique-leather shrink-0" />
            <span className="truncate">{contact.website}</span>
          </a>

          <a
            href={contact.github}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 py-1 text-xs font-body text-dark-ink hover:text-antique-leather transition-colors"
          >
            <GitHubMark className="w-3.5 h-3.5 text-antique-leather shrink-0" />
            <span className="truncate">{contact.github}</span>
          </a>

          {contact.linkedin.startsWith("http") ? (
            <a
              href={contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 py-1 text-xs font-body text-dark-ink hover:text-antique-leather transition-colors"
            >
              <LinkedInMark className="w-3.5 h-3.5 text-antique-leather shrink-0" />
              <span className="truncate">{contact.linkedin}</span>
            </a>
          ) : (
            <div className="flex items-center gap-2.5 py-1 text-xs font-body text-muted-brown">
              <LinkedInMark className="w-3.5 h-3.5 text-faded-sepia shrink-0" />
              <span>LinkedIn: {contact.linkedin}</span>
            </div>
          )}
        </div>
      </div>

      {/* Epilogue Closing Quote & Wax Seal */}
      <div className="mt-3 pt-2 border-t border-faded-sepia/30 flex items-center justify-between gap-2">
        <div>
          <p className="font-fell italic text-sm text-dark-ink">
            &ldquo;{contact.closingQuote}&rdquo;
          </p>
          <p className="font-chapter text-[10px] tracking-[0.22em] text-antique-leather mt-1">
            — {contact.signatureName}
          </p>
        </div>
        <WaxSeal initials="SB" />
      </div>
    </div>
  );
}

export function ContactChapterRight() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [feedback, setFeedback] = useState("");

  const validate = () => {
    if (fullName.trim().length < 2) {
      return "Please enter your full name (at least 2 characters).";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return "Please enter a valid email address.";
    }
    if (subject.trim().length < 3) {
      return "Please provide a brief subject (at least 3 characters).";
    }
    if (message.trim().length < 10) {
      return "Please write a message of at least 10 characters.";
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setStatus("error");
      setFeedback(validationError);
      return;
    }

    setStatus("submitting");
    setFeedback("");

    try {
      const res = await fetch("/api/contact.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
          companyWebsite: honeypot,
        }),
      });

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error(
          "The mail dispatch endpoint is unavailable in this preview server. When hosted on PHP/Apache or via direct email (helpitztec@gmail.com), messages are delivered directly."
        );
      }

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(
          data.error ||
            "Dispatch could not be completed. Please try emailing helpitztec@gmail.com directly."
        );
      }

      setStatus("success");
      setFeedback(
        data.message ||
          "Your letter has been dispatched to Sombit Biswas."
      );
      setFullName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      setStatus("error");
      setFeedback(
        err instanceof Error
          ? err.message
          : "Unable to dispatch message right now. Please write directly to helpitztec@gmail.com."
      );
    }
  };

  return (
    <div className="h-full flex flex-col justify-between py-1">
      <div>
        <div className="flex items-center justify-between border-b border-faded-sepia/35 pb-1 mb-2">
          <h3 className="font-chapter text-xs tracking-[0.18em] text-antique-leather uppercase">
            Dispatch a Manuscript Letter
          </h3>
          <span className="font-hand text-sm text-muted-brown">
            Sealed Post
          </span>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-2">
          {/* Anti-spam honeypot */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="company-website">Leave empty</label>
            <input
              id="company-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="contact-fullname"
              className="block font-chapter text-[9.5px] tracking-[0.16em] text-dark-ink/85 uppercase mb-0.5"
            >
              Full Name
            </label>
            <input
              id="contact-fullname"
              type="text"
              required
              maxLength={100}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/55 bg-vintage-cream/65 text-dark-ink placeholder:text-faded-sepia/70 font-body text-xs focus:outline-none focus:border-antique-leather focus:ring-1 focus:ring-antique-gold"
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="block font-chapter text-[9.5px] tracking-[0.16em] text-dark-ink/85 uppercase mb-0.5"
            >
              Email Address
            </label>
            <input
              id="contact-email"
              type="email"
              required
              maxLength={140}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/55 bg-vintage-cream/65 text-dark-ink placeholder:text-faded-sepia/70 font-body text-xs focus:outline-none focus:border-antique-leather focus:ring-1 focus:ring-antique-gold"
            />
          </div>

          <div>
            <label
              htmlFor="contact-subject"
              className="block font-chapter text-[9.5px] tracking-[0.16em] text-dark-ink/85 uppercase mb-0.5"
            >
              Subject
            </label>
            <input
              id="contact-subject"
              type="text"
              required
              maxLength={160}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Project inquiry, mentorship, or collaboration"
              className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/55 bg-vintage-cream/65 text-dark-ink placeholder:text-faded-sepia/70 font-body text-xs focus:outline-none focus:border-antique-leather focus:ring-1 focus:ring-antique-gold"
            />
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="block font-chapter text-[9.5px] tracking-[0.16em] text-dark-ink/85 uppercase mb-0.5"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              required
              rows={3}
              maxLength={3000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share the story of what you would like to build..."
              className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/55 bg-vintage-cream/65 text-dark-ink placeholder:text-faded-sepia/70 font-body text-xs resize-none focus:outline-none focus:border-antique-leather focus:ring-1 focus:ring-antique-gold"
            />
          </div>

          {status === "error" && (
            <div
              role="alert"
              className="flex items-start gap-1.5 p-2 rounded-sm border border-[#7C3427]/55 bg-[#7C3427]/10 text-[#582118] text-[11px] font-body"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{feedback}</span>
            </div>
          )}

          {status === "success" && (
            <div
              role="status"
              className="flex items-start gap-1.5 p-2 rounded-sm border border-antique-leather/50 bg-antique-gold/20 text-dark-ink text-[11px] font-body"
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-antique-leather" />
              <span>{feedback}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={status === "submitting"}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-sm border border-antique-leather bg-antique-leather text-vintage-cream hover:bg-deep-leather transition-colors font-chapter text-xs tracking-[0.18em] disabled:opacity-60"
          >
            <Send className="w-3.5 h-3.5 text-antique-gold" />
            <span>
              {status === "submitting" ? "DISPATCHING..." : "SEND MESSAGE"}
            </span>
          </button>
        </form>
      </div>

      <p className="font-hand text-xs text-muted-brown text-center mt-1">
        Verified server dispatch via PHP mail handler · Direct email always open
      </p>
    </div>
  );
}
