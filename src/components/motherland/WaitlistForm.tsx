"use client";

import { FormEvent, useState } from "react";

type Status = "idle" | "sending" | "ok" | "error";

export default function WaitlistForm({
  heading,
  intro,
  buttonLabel,
  success,
  shareText,
}: {
  heading: string;
  intro: string;
  buttonLabel: string;
  success: string;
  shareText: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [already, setAlready] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          phone: data.get("phone"),
          email: data.get("email"),
          website: data.get("website"),
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Something went wrong. Please try again.");
      setAlready(Boolean(body.already));
      setStatus("ok");
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  const shareHref = () => {
    const url = typeof window !== "undefined" ? window.location.origin : "";
    return `https://wa.me/?text=${encodeURIComponent(`${shareText} ${url}`.trim())}`;
  };

  return (
    <div className="ml-card" id="notify">
      {status === "ok" ? (
        <div className="ml-done">
          <div className="ml-done-mark" aria-hidden="true">✓</div>
          <h2>{already ? "You were already on the list" : "You’re in"}</h2>
          <p>{already ? "We’ve updated your details — we’ll message you the moment tickets drop." : success}</p>
          <a className="ml-share" href={shareHref()} target="_blank" rel="noopener">
            Share on WhatsApp
          </a>
          <button type="button" className="ml-again" onClick={() => setStatus("idle")}>
            Add someone else
          </button>
        </div>
      ) : (
        <>
          <h2>{heading}</h2>
          <p className="ml-card-intro">{intro}</p>
          <form onSubmit={onSubmit} noValidate>
            <div className="ml-field">
              <label htmlFor="wl-name">Your name</label>
              <input id="wl-name" name="name" autoComplete="name" required maxLength={120} placeholder="Ama Mensah" />
            </div>
            <div className="ml-field">
              <label htmlFor="wl-phone">Phone / WhatsApp</label>
              <input id="wl-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={40} placeholder="024 123 4567" />
            </div>
            <div className="ml-field">
              <label htmlFor="wl-email">
                Email <em>(optional)</em>
              </label>
              <input id="wl-email" name="email" type="email" autoComplete="email" maxLength={160} placeholder="you@example.com" />
            </div>
            <div className="ml-hp" aria-hidden="true">
              <label htmlFor="wl-website">Website</label>
              <input id="wl-website" name="website" tabIndex={-1} autoComplete="off" />
            </div>
            {status === "error" && (
              <p className="ml-error" role="alert">
                {error}
              </p>
            )}
            <button className="ml-submit" type="submit" disabled={status === "sending"}>
              {status === "sending" ? "Adding you…" : buttonLabel}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
