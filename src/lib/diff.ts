export type DiffPart = { text: string; type: "same" | "added" | "removed" };

/** Word-level diff (LCS) used to highlight corrections. */
export function diffWords(a: string, b: string): DiffPart[] {
  const x = a.split(/(\s+)/).filter((t) => t.length);
  const y = b.split(/(\s+)/).filter((t) => t.length);
  if (x.length * y.length > 1_000_000) return [{ text: b, type: "same" }];
  const norm = (t: string) => t.toLowerCase();
  const dp: number[][] = Array.from({ length: x.length + 1 }, () => new Array(y.length + 1).fill(0));
  for (let i = x.length - 1; i >= 0; i--)
    for (let j = y.length - 1; j >= 0; j--)
      dp[i][j] = norm(x[i]) === norm(y[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: DiffPart[] = [];
  const push = (text: string, type: DiffPart["type"]) => {
    const last = out[out.length - 1];
    if (last && last.type === type) last.text += text;
    else out.push({ text, type });
  };
  let i = 0, j = 0;
  while (i < x.length && j < y.length) {
    if (norm(x[i]) === norm(y[j])) { push(y[j], "same"); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { if (/\S/.test(x[i])) push(x[i] + " ", "removed"); i++; }
    else { push(y[j], /\S/.test(y[j]) ? "added" : "same"); j++; }
  }
  while (i < x.length) { if (/\S/.test(x[i])) push(x[i] + " ", "removed"); i++; }
  while (j < y.length) { push(y[j], /\S/.test(y[j]) ? "added" : "same"); j++; }
  return out;
}
