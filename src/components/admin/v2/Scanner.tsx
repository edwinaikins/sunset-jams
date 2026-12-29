"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import type { ScanResult } from "@/lib/shop/admin";

type Mode = "entry" | "merch";
type Log = { code: string; res: ScanResult; at: number };

declare global {
  interface Window {
    BarcodeDetector?: any;
  }
}

function tone(ok: boolean) {
  try {
    navigator.vibrate?.(ok ? 80 : [80, 60, 80]);
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new Ctx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = ok ? 880 : 220;
    g.gain.value = 0.08;
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + (ok ? 0.12 : 0.35));
    o.onended = () => ctx.close();
  } catch {}
}

export default function Scanner() {
  const [mode, setMode] = useState<Mode>("entry");
  const [cam, setCam] = useState<"off" | "starting" | "on" | "error">("off");
  const [camErr, setCamErr] = useState("");
  const [current, setCurrent] = useState<Log | null>(null);
  const [log, setLog] = useState<Log[]>([]);
  const [busy, setBusy] = useState(false);
  const [manual, setManual] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const lastCode = useRef<{ code: string; at: number }>({ code: "", at: 0 });
  const modeRef = useRef(mode);
  const busyRef = useRef(false);
  modeRef.current = mode;

  const submit = useCallback(async (code: string, collect = false) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/shop/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: modeRef.current, code, collect }),
      });
      if (res.status === 401) {
        window.location.href = "/admin/login?next=/admin/v2/scan";
        return;
      }
      const r: ScanResult = await res.json();
      const entry = { code, res: r, at: Date.now() };
      setCurrent(entry);
      setLog((l) => [entry, ...l].slice(0, 30));
      tone(r.ok);
    } catch {
      setCurrent({ code, res: { ok: false, result: "not_found", title: "No connection", detail: "Check the phone’s data and scan again." }, at: Date.now() });
      tone(false);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, []);

  const onCode = useCallback(
    (code: string) => {
      const now = Date.now();
      if (code === lastCode.current.code && now - lastCode.current.at < 4000) return; // same QR still in frame
      lastCode.current = { code, at: now };
      submit(code);
    },
    [submit]
  );

  const stop = useCallback(() => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setCam("off");
  }, []);

  async function start() {
    setCam("starting");
    setCamErr("");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 } }, audio: false });
      stream.current = s;
      if (video.current) {
        video.current.srcObject = s;
        await video.current.play();
      }
      setCam("on");
    } catch (e: any) {
      setCam("error");
      setCamErr(e?.name === "NotAllowedError" ? "Camera permission was refused. Allow it in the browser settings, or type codes below." : "Couldn’t open the camera. You can still type codes below.");
    }
  }

  // Decode loop: native BarcodeDetector where available (Android Chrome), jsQR elsewhere (iPhone).
  useEffect(() => {
    if (cam !== "on") return;
    let alive = true;
    let detector: any = null;
    let jsqr: any = null;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    (async () => {
      try {
        if (window.BarcodeDetector && (await window.BarcodeDetector.getSupportedFormats?.())?.includes("qr_code")) {
          detector = new window.BarcodeDetector({ formats: ["qr_code"] });
        }
      } catch {}
      if (!detector) jsqr = (await import("jsqr")).default;
      const tick = async () => {
        if (!alive) return;
        const v = video.current;
        if (v && v.readyState >= 2 && !busyRef.current) {
          try {
            if (detector) {
              const found = await detector.detect(v);
              if (found[0]?.rawValue) onCode(found[0].rawValue);
            } else if (jsqr && ctx) {
              const w = 640;
              const h = Math.round((v.videoHeight / v.videoWidth) * w) || 480;
              canvas.width = w;
              canvas.height = h;
              ctx.drawImage(v, 0, 0, w, h);
              const img = ctx.getImageData(0, 0, w, h);
              const r = jsqr(img.data, w, h, { inversionAttempts: "dontInvert" });
              if (r?.data) onCode(r.data);
            }
          } catch {}
        }
        setTimeout(tick, 180);
      };
      tick();
    })();
    return () => {
      alive = false;
    };
  }, [cam, onCode]);

  useEffect(() => stop, [stop]);

  function manualSubmit(e: FormEvent) {
    e.preventDefault();
    const c = manual.trim();
    if (!c) return;
    lastCode.current = { code: c, at: Date.now() };
    submit(c);
    setManual("");
  }

  const r = current?.res;
  const tone_ = !r ? "" : r.ok ? "good" : r.result === "already_used" || r.result === "wrong_mode" ? "warn" : "bad";
  const admitted = log.filter((l) => l.res.result === "admitted").reduce((s, l) => s + (l.res.admits || 1), 0);

  return (
    <div className="scan">
      <header className="scan-top">
        <Link href="/admin/v2" className="scan-back">← Admin</Link>
        <div className="scan-modes" role="tablist" aria-label="Scan mode">
          {(["entry", "merch"] as Mode[]).map((m) => (
            <button key={m} role="tab" aria-selected={mode === m} className={mode === m ? "on" : ""} onClick={() => { setMode(m); setCurrent(null); lastCode.current = { code: "", at: 0 }; }}>
              {m === "entry" ? "Gate entry" : "Merch booth"}
            </button>
          ))}
        </div>
        <span className="scan-count" title="Admitted on this device">{admitted} in</span>
      </header>

      <div className={`scan-view${cam === "on" ? " live" : ""}`}>
        <video ref={video} playsInline muted />
        {cam === "on" && <div className="scan-frame" aria-hidden="true" />}
        {cam !== "on" && (
          <div className="scan-start">
            <button className="scan-cam-btn" onClick={start} disabled={cam === "starting"}>
              {cam === "starting" ? "Opening camera…" : "Start camera"}
            </button>
            {camErr && <p>{camErr}</p>}
          </div>
        )}
        {r && (
          <div className={`scan-result ${tone_}`} role="status" aria-live="assertive" onClick={() => r.result !== "merch" && setCurrent(null)}>
            <strong>{r.title}</strong>
            {r.detail && <span>{r.detail}</span>}
            {r.buyer && <span className="scan-buyer">{r.buyer}{r.ref ? ` · ${r.ref}` : ""}</span>}
            {r.usedAt && <span>First scanned {new Date(r.usedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</span>}
            {r.merch && (
              <ul>
                {r.merch.map((m) => (
                  <li key={m.id} className={m.collected >= m.qty ? "done" : ""}>
                    {m.qty} × {m.label}
                    {m.collected >= m.qty ? " ✓" : ""}
                  </li>
                ))}
              </ul>
            )}
            {r.result === "merch" ? (
              <div className="scan-actions">
                <button className="scan-handover" disabled={busy} onClick={(e) => { e.stopPropagation(); submit(current!.code, true); }}>
                  Hand over all
                </button>
                <button className="scan-dismiss" onClick={(e) => { e.stopPropagation(); setCurrent(null); }}>Not now</button>
              </div>
            ) : (
              <small>Tap to clear · next scan replaces this</small>
            )}
          </div>
        )}
      </div>

      <form className="scan-manual" onSubmit={manualSubmit}>
        <input value={manual} onChange={(e) => setManual(e.target.value.toUpperCase())} placeholder={mode === "entry" ? "T-XXXX-XXXX" : "MX-XXXXXX or ticket"} autoCapitalize="characters" autoComplete="off" spellCheck={false} />
        <button type="submit" disabled={busy}>Check</button>
      </form>
      {cam === "on" && <button className="scan-stop" onClick={stop}>Stop camera</button>}

      {log.length > 0 && (
        <ol className="scan-log">
          {log.map((l) => (
            <li key={l.at} className={l.res.ok ? "good" : l.res.result === "already_used" ? "warn" : "bad"}>
              <span>{new Date(l.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
              <span>{l.res.title}</span>
              <code>{l.code}</code>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
