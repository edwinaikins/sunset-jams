"use client";

import { useEffect, useState } from "react";

// countdownTo is entered in Accra time (UTC+0). A value without a timezone is read as UTC.
function parseTarget(v: string): number | null {
  const s = v.trim();
  if (!s) return null;
  const iso = /[zZ]|[+-]\d\d:?\d\d$/.test(s) ? s : `${s.length <= 10 ? s + "T00:00" : s}Z`;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : null;
}

const pad = (n: number) => String(n).padStart(2, "0");

export default function Countdown({ to, label }: { to: string; label: string }) {
  const target = parseTarget(to);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (target === null) return null;
  const left = now === null ? null : Math.max(0, target - now);
  const parts =
    left === null
      ? ["--", "--", "--", "--"]
      : [
          String(Math.floor(left / 86400000)),
          pad(Math.floor(left / 3600000) % 24),
          pad(Math.floor(left / 60000) % 60),
          pad(Math.floor(left / 1000) % 60),
        ];
  const units = ["Days", "Hours", "Mins", "Secs"];

  return (
    <div className="ml-countdown" role="timer" aria-label={label}>
      <div className="ml-count-tiles">
        {parts.map((p, i) => (
          <div className="ml-count-tile" key={units[i]}>
            <strong>{p}</strong>
            <span>{units[i]}</span>
          </div>
        ))}
      </div>
      <p className="ml-count-label">{left === 0 ? "It’s here." : label}</p>
    </div>
  );
}
