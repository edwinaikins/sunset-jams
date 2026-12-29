// Prices are integers in pesewas. GH₵ 1 = 100 pesewas.
export function ghs(pesewas: number): string {
  const cedis = pesewas / 100;
  const whole = Number.isInteger(cedis);
  return `GH₵ ${cedis.toLocaleString("en-GH", { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 })}`;
}

export function toPesewas(cedis: string | number): number {
  const n = typeof cedis === "number" ? cedis : Number(String(cedis).replace(/[^\d.]/g, ""));
  return Math.round(n * 100);
}
