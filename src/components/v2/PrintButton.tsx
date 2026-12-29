"use client";

export default function PrintButton() {
  return (
    <button type="button" className="v2-print" onClick={() => window.print()}>
      Save / print tickets
    </button>
  );
}
