import type { SopSection } from "./sops";

/**
 * Small BM25 keyword search over SOP sections.
 *
 * Only used when the SOP library grows past the prompt budget. With the current 10 SOPs
 * (about 47 KB) every section fits in the prompt, which is the most reliable option.
 */

const STOP = new Set(
  "a an and are as at be but by can do does for from how i if in is it its me my of on or our should so that the their them then there they this to us was we what when where which who why will with you your".split(
    " ",
  ),
);

function tokens(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9$]+/g, " ")
    .split(" ")
    .filter((t) => t && !STOP.has(t))
    .map((t) => (t.length > 4 ? t.replace(/(ing|ed|es|s)$/, "") : t));
}

export function retrieve(sections: SopSection[], query: string, k: number): SopSection[] {
  const docs = sections.map((s) => tokens(`${s.sopTitle} ${s.parent ?? ""} ${s.section} ${s.section} ${s.text}`));
  const avg = docs.reduce((n, d) => n + d.length, 0) / Math.max(docs.length, 1);
  const df = new Map<string, number>();
  for (const d of docs) for (const t of new Set(d)) df.set(t, (df.get(t) ?? 0) + 1);

  const q = [...new Set(tokens(query))];
  const N = docs.length;
  const scored = docs.map((d, i) => {
    const tf = new Map<string, number>();
    for (const t of d) tf.set(t, (tf.get(t) ?? 0) + 1);
    let score = 0;
    for (const t of q) {
      const f = tf.get(t);
      if (!f) continue;
      const idf = Math.log(1 + (N - (df.get(t) ?? 0) + 0.5) / ((df.get(t) ?? 0) + 0.5));
      score += (idf * f * 2.2) / (f + 1.2 * (0.25 + 0.75 * (d.length / avg)));
    }
    return { i, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((s) => sections[s.i]);
}
