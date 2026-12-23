// Esercizi numerici infiniti: ogni generatore estrae dati nuovi e restituisce domanda, valore e svolgimento.
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const r = (v, d = 3) => Number(v.toFixed(d));
const num = (q, value, why, unit = "", tol) => ({ type: "num", q, value: r(value, 4), tol: tol ?? Math.max(0.011, Math.abs(value) * 0.006), unit, why });
const sum = (a) => a.reduce((x, y) => x + y, 0), mean = (a) => sum(a) / a.length;
const arr = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = ri(0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const sig = (z) => 1 / (1 + Math.exp(-z));
const lg = Math.log2;
const H = (c) => { const n = sum(c); return -sum(c.map((x) => (x ? (x / n) * lg(x / n) : 0))); };
const gini = (c) => { const n = sum(c); return 1 - sum(c.map((x) => (x / n) ** 2)); };
const L = (a) => a.join(",\\;");

export const EXERCISES = [
  { id: "sturges", ch: 3, name: "Bin di Sturges", make() {
    const n = pick([50, 100, 200, 300, 500, 800, 1500, 2000, 5000]), v = Math.ceil(lg(n) + 1);
    return num(`Quanti bin suggerisce la regola di Sturges per \\(n=${n}\\) valori?`, v, `\\(\\lceil\\log_2${n}+1\\rceil=\\lceil${r(lg(n) + 1, 2)}\\rceil=${v}\\).`, "", 0);
  } },
  { id: "iqr", ch: 3, name: "Limiti del box plot", make() {
    const q1 = ri(10, 40), i = ri(4, 20), up = Math.random() < 0.5, v = up ? q1 + i + 1.5 * i : q1 - 1.5 * i;
    return num(`\\(Q_1=${q1}\\), \\(Q_3=${q1 + i}\\). ${up ? "Sopra" : "Sotto"} quale valore un punto è outlier?`, v, `\\(IQR=${i}\\), ${up ? `\\(${q1 + i}+1.5\\cdot${i}=${v}\\)` : `\\(${q1}-1.5\\cdot${i}=${v}\\)`}.`);
  } },
  { id: "pearson", ch: 4, name: "Correlazione di Pearson", make() {
    const x = [1, 2, 3, 4]; let y; do y = arr(4, () => ri(0, 9)); while (new Set(y).size < 3);
    const my = mean(y), a = sum(x.map((t, i) => (t - 2.5) * (y[i] - my))), b = sum(y.map((t) => (t - my) ** 2)), v = a / Math.sqrt(5 * b);
    return num(`\\(x=(1,2,3,4)\\), \\(y=(${y})\\). Correlazione di Pearson?`, v, `Medie \\(2.5\\) e \\(${r(my)}\\). Numeratore \\(${r(a)}\\), denominatore \\(\\sqrt{5\\cdot${r(b)}}=${r(Math.sqrt(5 * b))}\\): \\(r=${r(v)}\\).`);
  } },
  { id: "norm", ch: 6, name: "Normalizzazioni", make() {
    if (Math.random() < 0.5) { const a = ri(0, 20), b = a + ri(20, 100), x = ri(a + 1, b - 1), v = (x - a) / (b - a); return num(`Min-max su \\([0,1]\\): minimo \\(${a}\\), massimo \\(${b}\\). Quanto diventa \\(${x}\\)?`, v, `\\((${x}-${a})/(${b}-${a})=${r(v)}\\).`); }
    const m = ri(10, 80), s = pick([2, 4, 5, 8, 10]), x = m + ri(-20, 20), v = (x - m) / s; return num(`Z-score di \\(${x}\\) con media \\(${m}\\) e deviazione standard \\(${s}\\)?`, v, `\\((${x}-${m})/${s}=${r(v)}\\).`);
  } },
  { id: "pca", ch: 6, name: "Varianza spiegata", make() {
    const a = ri(2, 6), c = ri(1, 3), v = (100 * (a + c)) / (2 * a); if (c > a) return this.make();
    return num(`\\(V=\\begin{pmatrix}${a}&${c}\\\\${c}&${a}\\end{pmatrix}\\). Che percentuale di varianza spiega PC1?`, v, `Autovalori \\(${a}\\pm${c}\\): \\(${a + c}/${2 * a}=${r(v, 1)}\\%\\).`, "%");
  } },
  { id: "minkowski", ch: 7, name: "Distanze di Minkowski", make() {
    const x = arr(3, () => ri(0, 6)), y = arr(3, () => ri(0, 6)), d = x.map((t, i) => Math.abs(t - y[i])), [n, v, w] = pick([["Manhattan", sum(d), `\\(${d.join("+")}\\)`], ["euclidea", Math.hypot(...d), `\\(\\sqrt{${d.map((t) => t * t).join("+")}}\\)`], ["\\(L_{max}\\)", Math.max(...d), `massimo di \\(${L(d)}\\)`]]);
    return num(`Distanza ${n} fra \\((${x})\\) e \\((${y})\\)?`, v, `${w} \\(=${r(v)}\\).`);
  } },
  { id: "jaccard", ch: 7, name: "SMC e Jaccard", make() {
    let p, q; do { p = arr(8, () => +(Math.random() < 0.4)); q = arr(8, () => +(Math.random() < 0.4)); } while (sum(p) + sum(q) < 3);
    const m = (a, b) => p.filter((x, i) => x === a && q[i] === b).length, a = m(1, 1), u = 8 - m(0, 0), j = Math.random() < 0.6, v = j ? a / u : (a + m(0, 0)) / 8;
    return num(`\\(p=${p.join("")}\\), \\(q=${q.join("")}\\). ${j ? "Jaccard" : "Simple matching"}?`, v, `\\(M_{11}=${a}\\), \\(M_{00}=${m(0, 0)}\\): \\(${j ? `${a}/${u}` : `(${a}+${m(0, 0)})/8`}=${r(v)}\\).`);
  } },
  { id: "coseno", ch: 7, name: "Coseno", make() {
    const x = arr(3, () => ri(0, 4)), y = arr(3, () => ri(0, 4)); x[0] ||= 1; y[1] ||= 2; const p = sum(x.map((t, i) => t * y[i])), a = Math.hypot(...x), b = Math.hypot(...y), v = p / a / b;
    return num(`Coseno fra \\((${x})\\) e \\((${y})\\)?`, v, `\\(\\frac{${p}}{${r(a)}\\cdot${r(b)}}=${r(v)}\\).`);
  } },
  { id: "entropia", ch: 7, name: "Entropia", make() {
    const c = arr(pick([2, 3, 4]), () => ri(1, 8)), v = H(c); return num(`Entropia in bit di una colonna con conteggi \\(${L(c)}\\)?`, v, `Su \\(${sum(c)}\\) valori: \\(-\\sum p\\log_2p=${r(v)}\\).`, "bit");
  } },
  { id: "kmeans", ch: 9, name: "Un passo di K-means", make() {
    const x = shuffle(arr(20, (i) => i)).slice(0, 6).sort((a, b) => a - b), a = x[ri(0, 1)], b = x[ri(3, 5)], g = x.filter((t) => Math.abs(t - a) <= Math.abs(t - b)), h = x.filter((t) => !g.includes(t)), s = Math.random() < 0.5, k = s ? g : h, v = mean(k);
    return num(`Punti \\(${L(x)}\\). Centroidi \\(${a}\\) e \\(${b}\\) (a pari distanza, il primo). Dopo un'iterazione, dove sta il ${s ? "primo" : "secondo"} centroide?`, v, `Assegnati: \\(\\{${g}\\}\\) e \\(\\{${h}\\}\\). Media di \\(\\{${k}\\}\\): \\(${r(v)}\\).`);
  } },
  { id: "sse", ch: 9, name: "SSE", make() {
    const a = arr(3, () => ri(0, 6)), b = arr(3, () => ri(10, 16)), f = (c) => sum(c.map((x) => (x - mean(c)) ** 2)), v = f(a) + f(b);
    return num(`Cluster \\(\\{${a}\\}\\) e \\(\\{${b}\\}\\). SSE totale?`, v, `Medie \\(${r(mean(a))}\\) e \\(${r(mean(b))}\\): \\(${r(f(a))}+${r(f(b))}=${r(v)}\\).`);
  } },
  { id: "linkage", ch: 10, name: "Distanza fra cluster", make() {
    const a = [ri(0, 3), ri(4, 6)], b = [ri(9, 11), ri(12, 16)], d = a.flatMap((x) => b.map((y) => y - x)), w = ((mean(b) - mean(a)) ** 2 * 4) / 4, [n, v] = pick([["single link (MIN)", Math.min(...d)], ["complete link (MAX)", Math.max(...d)], ["group average", mean(d)], ["Ward (aumento di SSE)", w]]);
    return num(`Cluster \\(\\{${a}\\}\\) e \\(\\{${b}\\}\\) su una retta. Distanza ${n}?`, v, n[0] === "W" ? `\\(\\frac{2\\cdot2}{4}(${mean(b)}-${mean(a)})^2=${r(v)}\\).` : `Le quattro distanze: \\(${L(d)}\\). Risultato \\(${r(v)}\\).`);
  } },
  { id: "dbscan", ch: 11, name: "Core, border, noise", make() {
    const x = shuffle(arr(24, (i) => i)).slice(0, 9).sort((a, b) => a - b), e = pick([2, 3]), m = pick([3, 4]), n = x.map((p) => x.filter((q) => Math.abs(p - q) <= e).length), c = x.filter((_, i) => n[i] >= m), t = pick(["core", "noise"]), v = t === "core" ? c.length : x.filter((p) => !c.some((q) => Math.abs(p - q) <= e)).length;
    return num(`Punti \\(${L(x)}\\), \\(Eps=${e}\\), \\(MinPts=${m}\\) (il punto conta se stesso). Quanti sono ${t}?`, v, `Vicini di ciascuno: \\(${L(n)}\\). Core: \\(\\{${c}\\}\\).${t === "noise" ? " Rumore: chi non è entro Eps da nessun core." : ""}`, "", 0);
  } },
  { id: "em", ch: 12, name: "Passo E di EM", make() {
    const m = ri(2, 5), x = pick([0, 0.5, 1, 1.5, 2, 2.5]), p = pick([0.5, 0.3, 0.7]), a = p * Math.exp(-(x ** 2) / 2), b = (1 - p) * Math.exp(-((x - m) ** 2) / 2), v = a / (a + b);
    return num(`Due gaussiane con \\(\\sigma=1\\), \\(\\mu_1=0\\), \\(\\mu_2=${m}\\), \\(\\pi_1=${p}\\). Quanto vale \\(P(1\\mid x=${x})\\)?`, v, `\\(\\frac{${p}e^{-${r(x * x / 2)}}}{${p}e^{-${r(x * x / 2)}}+${r(1 - p)}e^{-${r((x - m) ** 2 / 2)}}}=${r(v)}\\).`);
  } },
  { id: "silhouette", ch: 13, name: "Silhouette", make() {
    const a = ri(1, 9), b = ri(1, 12), v = (b - a) / Math.max(a, b); return num(`Un punto dista in media \\(${a}\\) dal suo cluster e \\(${b}\\) dal cluster più vicino. Silhouette?`, v, `\\((${b}-${a})/${Math.max(a, b)}=${r(v)}\\).`);
  } },
  { id: "regola", ch: 14, name: "Supporto e confidenza", make() {
    const T = arr(8, () => "ABCD".split("").filter(() => Math.random() < 0.6)).map((t) => (t.length ? t : ["A"])), [x, y] = shuffle([..."ABCD"]), a = T.filter((t) => t.includes(x)).length, b = T.filter((t) => t.includes(x) && t.includes(y)).length; if (!a) return this.make();
    const c = Math.random() < 0.6, v = c ? b / a : b / 8; return num(`Transazioni: ${T.map((t) => t.join("")).join(", ")}. ${c ? "Confidenza" : "Supporto"} di \\(${x}\\to ${y}\\)?`, v, `\\(\\sigma(${x}${y})=${b}\\), \\(\\sigma(${x})=${a}\\): \\(${b}/${c ? a : 8}=${r(v)}\\).`);
  } },
  { id: "nregole", ch: 14, name: "Quante regole", make() {
    if (Math.random() < 0.5) { const d = ri(3, 7), v = 3 ** d - 2 ** (d + 1) + 1; return num(`Con \\(${d}\\) prodotti, quante regole di associazione sono possibili?`, v, `\\(3^{${d}}-2^{${d + 1}}+1=${v}\\).`, "", 0); }
    const k = ri(3, 7), v = 2 ** k - 2; return num(`Quante regole si ricavano da un itemset frequente di \\(${k}\\) prodotti?`, v, `\\(2^{${k}}-2=${v}\\).`, "", 0);
  } },
  { id: "lift", ch: 16, name: "Lift", make() {
    const n = 100, x = ri(20, 60), y = ri(20, 60), b = ri(Math.max(5, x + y - 95), Math.min(x, y)), v = (b * n) / (x * y); return num(`Su \\(100\\) scontrini: \\(X\\) in \\(${x}\\), \\(Y\\) in \\(${y}\\), insieme in \\(${b}\\). Lift?`, v, `\\(\\frac{${b}/${x}}{${y}/100}=${r(v)}\\): ${v > 1.005 ? "correlazione positiva" : v < 0.995 ? "negativa" : "indipendenti"}.`);
  } },
  { id: "istanze", ch: 18, name: "Istanze di una sequenza", make() {
    const s = arr(7, () => pick(["A", "B", "C", "AB", "AC", "BC"])), [x, y] = pick([["A", "B"], ["B", "C"], ["A", "A"], ["C", "A"]]), t = []; s.forEach((e, i) => s.forEach((f, j) => { if (i < j && e.includes(x) && f.includes(y)) t.push(`(${i},${j})`); }));
    return num(`Sequenza \\(\\langle${s.map((e) => `\\{${[...e]}\\}`).join("\\,")}\\rangle\\), tempi da 0. Quante istanze di \\(\\langle\\{${x}\\}\\{${y}\\}\\rangle\\)?`, t.length, t.length ? `\\(${t.join("\\;")}\\).` : "Nessuna.", "", 0);
  } },
  { id: "gap", ch: 19, name: "Istanze con max-gap", make() {
    const s = arr(8, () => pick(["A", "B", "C", "AB", "BC"])), g = pick([2, 3]), t = [], o = []; s.forEach((e, i) => s.forEach((f, j) => { if (i < j && e.includes("A") && f.includes("B")) (j - i <= g ? t : o).push(`(${i},${j})`); }));
    return num(`Sequenza \\(\\langle${s.map((e) => `\\{${[...e]}\\}`).join("\\,")}\\rangle\\), tempi da 0. Istanze di \\(\\langle\\{A\\}\\{B\\}\\rangle\\) con max-gap \\(${g}\\)?`, t.length, `Valide: \\(${t.join("\\;") || "\\text{nessuna}"}\\).${o.length ? ` Troppo lontane: \\(${o.join("\\;")}\\).` : ""}`, "", 0);
  } },
  { id: "media-mobile", ch: 20, name: "Media mobile", make() {
    const x = arr(6, () => ri(5, 30)), i = ri(1, 4), v = mean(x.slice(i - 1, i + 2)); return num(`Serie \\(${L(x)}\\). Media mobile centrata con \\(w=3\\) sul ${i + 1}° valore?`, v, `\\((${x.slice(i - 1, i + 2).join("+")})/3=${r(v)}\\).`);
  } },
  { id: "dtw", ch: 21, name: "Dynamic time warping", make() {
    const x = arr(ri(3, 4), () => ri(0, 6)), y = arr(ri(3, 5), () => ri(0, 6)), g = x.map(() => []); x.forEach((p, i) => y.forEach((q, j) => { g[i][j] = Math.abs(p - q) + (i || j ? Math.min(i && j ? g[i - 1][j - 1] : 1e9, i ? g[i - 1][j] : 1e9, j ? g[i][j - 1] : 1e9) : 0); }));
    return num(`DTW fra \\(\\langle${x}\\rangle\\) e \\(\\langle${y}\\rangle\\) con costo \\(|x-y|\\)?`, g.at(-1).at(-1), `Matrice cumulata, riga per riga: ${g.map((t) => `\\((${t})\\)`).join(" ")}.`, "", 0);
  } },
  { id: "paa", ch: 22, name: "PAA", make() {
    const x = arr(8, () => ri(0, 9)), m = pick([2, 4]), i = ri(0, m - 1), b = x.slice((i * 8) / m, ((i + 1) * 8) / m), v = mean(b); return num(`Serie \\(${L(x)}\\), PAA con \\(${m}\\) segmenti. Valore del ${i + 1}° segmento?`, v, `\\((${b.join("+")})/${b.length}=${r(v)}\\).`);
  } },
  { id: "rete", ch: 24, name: "Misure di una rete", make() {
    if (Math.random() < 0.5) { const n = ri(5, 20), l = ri(n - 1, Math.min(3 * n, (n * (n - 1)) / 2)), d = Math.random() < 0.5, v = d ? (2 * l) / (n * (n - 1)) : (2 * l) / n; return num(`Rete non orientata, \\(N=${n}\\), \\(L=${l}\\). ${d ? "Densità" : "Grado medio"}?`, v, `\\(${d ? `\\frac{2\\cdot${l}}{${n}\\cdot${n - 1}}` : `\\frac{2\\cdot${l}}{${n}}`}=${r(v)}\\).`); }
    const k = ri(3, 7), M = (k * (k - 1)) / 2, e = ri(0, M), v = e / M; return num(`Un nodo ha \\(${k}\\) vicini, con \\(${e}\\) archi fra loro. Coefficiente di clustering?`, v, `Archi possibili \\(${M}\\): \\(${e}/${M}=${r(v)}\\).`);
  } },
  { id: "modularita", ch: 25, name: "Modularità", make() {
    const a = ri(3, 8), b = ri(3, 8), c = ri(1, 4), l = a + b + c, v = a / l - ((2 * a + c) / (2 * l)) ** 2 + b / l - ((2 * b + c) / (2 * l)) ** 2; return num(`Due comunità con \\(${a}\\) e \\(${b}\\) archi interni, e \\(${c}\\) archi fra loro. Modularità?`, v, `\\(L=${l}\\), gradi \\(${2 * a + c}\\) e \\(${2 * b + c}\\): \\(Q=\\frac{${a}}{${l}}-(\\frac{${2 * a + c}}{${2 * l}})^2+\\frac{${b}}{${l}}-(\\frac{${2 * b + c}}{${2 * l}})^2=${r(v)}\\).`);
  } },
  { id: "gower", ch: 26, name: "Distanza di Gower", make() {
    const a = ri(20, 60), b = ri(20, 60), R = pick([40, 50, 80]), s = ri(0, 1), t = ri(0, 1), v = (Math.abs(a - b) / R + s + t) / 3; return num(`Età \\(${a}\\) e \\(${b}\\) (range \\(${R}\\)), paese ${s ? "diverso" : "uguale"}, lavoro ${t ? "diverso" : "uguale"}. Distanza di Gower con pesi uguali?`, v, `\\((${r(Math.abs(a - b) / R)}+${s}+${t})/3=${r(v)}\\).`);
  } },
  { id: "ctfidf", ch: 27, name: "c-TF-IDF", make() {
    const n = ri(1, 8), N = ri(10, 40), A = ri(10, 40), f = n + ri(0, 10), v = (n / N) * Math.log(1 + A / f); return num(`Una parola compare \\(${n}\\) volte in un cluster di \\(${N}\\) parole e \\(${f}\\) in tutto; \\(A=${A}\\). c-TF-IDF (ln)?`, v, `\\(\\frac{${n}}{${N}}\\ln(1+\\frac{${A}}{${f}})=${r(v)}\\).`, "", 0.004);
  } },
  { id: "impurita", ch: 30, name: "Impurità di un nodo", make() {
    const c = [ri(1, 9), ri(1, 9)], [n, v] = pick([["Gini", gini(c)], ["Entropia", H(c)], ["Errore di classificazione", 1 - Math.max(...c) / sum(c)]]); return num(`Nodo con \\(${c[0]}\\) sì e \\(${c[1]}\\) no. ${n}?`, v, `\\(p=${r(c[0] / sum(c))}\\), \\(1-p=${r(c[1] / sum(c))}\\): \\(${r(v)}\\).`, "", 0.004);
  } },
  { id: "split", ch: 30, name: "Guadagno di uno split", make() {
    const a = [ri(1, 7), ri(0, 6)], b = [ri(0, 6), ri(1, 7)], p = [a[0] + b[0], a[1] + b[1]], n = sum(p), e = Math.random() < 0.5, f = e ? H : gini, w = (sum(a) * f(a) + sum(b) * f(b)) / n, v = f(p) - w;
    return num(`Padre \\((${p})\\), figli \\((${a})\\) e \\((${b})\\). Guadagno con ${e ? "l'entropia" : "Gini"}?`, v, `Padre \\(${r(f(p))}\\); figli \\(${r(f(a))}\\) e \\(${r(f(b))}\\), pesati \\(\\frac{${sum(a)}}{${n}}\\) e \\(\\frac{${sum(b)}}{${n}}\\): \\(${r(w)}\\). Differenza \\(${r(v)}\\).`, "", 0.004);
  } },
  { id: "pessimistico", ch: 31, name: "Errore pessimistico", make() {
    const n = pick([20, 24, 30, 40, 50]), e = ri(1, 8), k = ri(2, 9), o = pick([0.5, 1, 2]), v = (e + o * k) / n; return num(`Albero con \\(${k}\\) foglie e \\(${e}\\) errori su \\(${n}\\) record, \\(\\Omega=${o}\\). Errore stimato?`, v, `\\((${e}+${o}\\cdot${k})/${n}=${r(v)}\\).`);
  } },
  { id: "metriche", ch: 32, name: "Precision, recall, F1", make() {
    const tp = ri(5, 60), fp = ri(0, 40), fn = ri(0, 40), tn = ri(20, 200), p = tp / (tp + fp), q = tp / (tp + fn), [n, v] = pick([["Precision", p], ["Recall", q], ["F1", (2 * p * q) / (p + q)], ["Accuratezza", (tp + tn) / (tp + tn + fp + fn)], ["FPR", fp / (fp + tn)]]);
    return num(`TP \\(${tp}\\), FP \\(${fp}\\), FN \\(${fn}\\), TN \\(${tn}\\). ${n}?`, v, `\\(P=${r(p)}\\), \\(R=${r(q)}\\). ${n}: \\(${r(v)}\\).`);
  } },
  { id: "auc", ch: 32, name: "AUC di una lista", make() {
    let y; do y = arr(8, () => ri(0, 1)); while (sum(y) < 2 || sum(y) > 6); const P = sum(y), N = 8 - P; let g = 0; y.forEach((a, i) => y.forEach((b, j) => { if (a && !b && i < j) g++; })); const v = g / (P * N);
    return num(`Record ordinati per punteggio decrescente: \\(${y.map((t) => (t ? "+" : "-")).join("\\;")}\\). AUC?`, v, `È la frazione di coppie (+, −) con il + davanti: \\(${g}/(${P}\\cdot${N})=${r(v)}\\).`);
  } },
  { id: "foil", ch: 33, name: "Guadagno di FOIL", make() {
    const p0 = ri(5, 20), n0 = ri(5, 20), p1 = ri(2, p0), n1 = ri(0, n0 - 1), v = p1 * (lg(p1 / (p1 + n1)) - lg(p0 / (p0 + n0))); return num(`Prima la regola copre \\((${p0}+,${n0}-)\\), dopo \\((${p1}+,${n1}-)\\). Guadagno di FOIL?`, v, `\\(${p1}\\,[\\log_2\\tfrac{${p1}}{${p1 + n1}}-\\log_2\\tfrac{${p0}}{${p0 + n0}}]=${r(v)}\\).`, "", 0.02);
  } },
  { id: "knn", ch: 34, name: "kNN pesato", make() {
    const d = [pick([1, 2]), pick([2, 3]), pick([3, 4])], v = 1 / d[1] ** 2 + 1 / d[2] ** 2; return num(`\\(k=3\\): un vicino di classe A a distanza \\(${d[0]}\\), due di classe B a \\(${d[1]}\\) e \\(${d[2]}\\). Peso totale di B con \\(1/d^2\\)?`, v, `\\(\\frac1{${d[1] ** 2}}+\\frac1{${d[2] ** 2}}=${r(v)}\\). A pesa \\(${r(1 / d[0] ** 2)}\\): vince ${1 / d[0] ** 2 > v ? "A" : "B"}.`);
  } },
  { id: "voto", ch: 35, name: "Errore del voto", make() {
    const e = pick([0.1, 0.15, 0.2, 0.25, 0.3, 0.4]), n = pick([3, 5]), C = n === 3 ? [[2, 3], [3, 1]] : [[3, 10], [4, 5], [5, 1]], v = sum(C.map(([k, c]) => c * e ** k * (1 - e) ** (n - k))); return num(`\\(${n}\\) classificatori indipendenti, ciascuno con errore \\(${e}\\). Errore del voto di maggioranza?`, v, `\\(${C.map(([k, c]) => `${c}\\cdot${e}^${k}\\cdot${r(1 - e)}^${n - k}`).join("+")}=${r(v, 4)}\\).`, "", 0.002);
  } },
  { id: "adaboost", ch: 35, name: "Pesi di AdaBoost", make() {
    const n = pick([5, 10, 20]), k = ri(1, Math.ceil(n / 2) - 1), e = k / n, a = 0.5 * Math.log((1 - e) / e); if (Math.random() < 0.5) return num(`\\(${n}\\) record con pesi uguali, \\(${k}\\) sbagliati. Quanto vale \\(\\alpha\\)?`, a, `\\(\\varepsilon=${r(e)}\\), \\(\\frac12\\ln\\frac{${r(1 - e)}}{${r(e)}}=${r(a)}\\).`);
    const v = 1 / (2 * k); return num(`\\(${n}\\) record con pesi uguali a somma 1, \\(${k}\\) sbagliati. Dopo l'aggiornamento, quanto pesa ogni sbagliato?`, v, `Dopo la normalizzazione gli sbagliati pesano insieme sempre \\(0.5\\): \\(0.5/${k}=${r(v)}\\).`, "", 0.002);
  } },
  { id: "percettrone", ch: 36, name: "Un passo del percettrone", make() {
    const w = arr(2, () => ri(-2, 2)), x = arr(2, () => ri(1, 3)), l = pick([0.1, 0.5, 1]), s = w[0] * x[0] + w[1] * x[1], o = s >= 0 ? 1 : 0, y = 1 - o, v = w[0] + l * (y - o) * x[0]; return num(`\\(w=(${w})\\), \\(x=(${x})\\), \\(\\lambda=${l}\\), classe vera \\(${y}\\), uscita \\(1\\) se \\(w\\cdot x\\ge0\\), altrimenti \\(0\\). Nuovo \\(w_1\\)?`, v, `\\(w\\cdot x=${s}\\), uscita \\(${o}\\): \\(${w[0]}+${l}\\cdot(${y - o})\\cdot${x[0]}=${r(v)}\\).`);
  } },
  { id: "backprop", ch: 37, name: "Backpropagation", make() {
    const z = pick([0.2, 0.4, 0.6, 0.7, 0.8]), t = ri(0, 1), d = (t - z) * z * (1 - z); if (Math.random() < 0.4) return num(`Neurone di uscita con \\(Z=${z}\\), target \\(${t}\\). Quanto vale \\(\\delta\\)?`, d, `\\((${t}-${z})\\cdot${z}\\cdot${r(1 - z)}=${r(d, 4)}\\).`, "", 0.002);
    const h = pick([0.3, 0.5, 0.6, 0.9]), w = pick([0.5, -0.4, 0.8, 1]); if (Math.random() < 0.5) { const v = w + d * h; return num(`Uscita \\(Z=${z}\\), target \\(${t}\\); il neurone nascosto vale \\(${h}\\), peso \\(${w}\\), \\(\\lambda=1\\). Nuovo peso?`, v, `\\(\\delta=${r(d, 4)}\\), \\(${w}+(${r(d, 4)})\\cdot${h}=${r(v, 4)}\\).`, "", 0.002); }
    const v = h * (1 - h) * d * w; return num(`Uscita con \\(\\delta=${r(d, 4)}\\). Un neurone nascosto con \\(Z=${h}\\) le è collegato con peso \\(${w}\\). Il suo \\(\\delta\\)?`, v, `\\(${h}\\cdot${r(1 - h)}\\cdot(${r(d, 4)})\\cdot(${w})=${r(v, 4)}\\).`, "", 0.0005);
  } },
  { id: "forward", ch: 37, name: "Passo in avanti", make() {
    const x = [pick([0, 0.5, 0.9, 1]), pick([0.3, 0.6, 1])], w = [pick([0.5, -0.5, 1]), pick([0.5, 0.2, -1])], b = pick([0, 0.5, -0.5]), n = x[0] * w[0] + x[1] * w[1] + b, v = sig(n); return num(`Ingressi \\((${x})\\), pesi \\((${w})\\), bias \\(${b}\\), sigmoide. Uscita?`, v, `\\(net=${r(n)}\\), \\(1/(1+e^{${r(-n)}})=${r(v)}\\).`, "", 0.004);
  } },
  { id: "smote", ch: 38, name: "SMOTE", make() {
    const a = [ri(0, 6), ri(0, 6)], b = [ri(0, 9), ri(0, 9)], u = pick([0.25, 0.5, 0.2, 0.75]), i = ri(0, 1), v = a[i] + u * (b[i] - a[i]); return num(`SMOTE da \\((${a})\\) verso \\((${b})\\) con \\(u=${u}\\). ${i ? "Seconda" : "Prima"} coordinata del punto nuovo?`, v, `\\(${a[i]}+${u}\\,(${b[i]}-${a[i]})=${r(v)}\\).`);
  } },
  { id: "shapelet", ch: 39, name: "Distanza da uno shapelet", make() {
    const t = arr(5, () => ri(0, 6)), s = [ri(0, 6), ri(0, 6)], d = arr(4, (i) => Math.hypot(t[i] - s[0], t[i + 1] - s[1])), v = Math.min(...d); return num(`\\(T=${L(t)}\\), \\(S=${L(s)}\\). Distanza euclidea minima \\(d(T,S)\\)?`, v, `Alle quattro posizioni: \\(${L(d.map((q) => r(q, 2)))}\\).`);
  } },
  { id: "mad", ch: 40, name: "MAD", make() {
    const x = [...arr(6, () => ri(0, 12)), ri(30, 60)].sort((a, b) => a - b), m = x[3], d = x.map((t) => Math.abs(t - m)).sort((a, b) => a - b), v = d[3]; return num(`Valori \\(${L(x)}\\). Quanto vale il MAD?`, v, `Mediana \\(${m}\\). Distanze in ordine: \\(${L(d)}\\). La mediana è \\(${v}\\).`, "", 0);
  } },
  { id: "lof", ch: 40, name: "LOF", make() {
    const k = pick([2, 3]), o = arr(k, () => pick([0.5, 1, 1.5, 2, 2.5])), p = pick([0.25, 0.5, 1, 2]), v = mean(o) / p; return num(`\\(lrd(p)=${p}\\); i suoi ${k} vicini hanno lrd \\(${L(o)}\\). LOF di \\(p\\)?`, v, `\\(${r(mean(o))}/${p}=${r(v)}\\): ${v > 1.5 ? "sospetto" : "normale"}.`);
  } },
  { id: "laplace", ch: 42, name: "Rumore di Laplace", make() {
    const e = pick([0.1, 0.2, 0.5, 1, 2]), s = pick([1, 10, 50, 100]), b = s / e; if (Math.random() < 0.6) return num(`${s === 1 ? "Un conteggio" : `Una somma di valori in \\([0,${s}]\\)`} con \\(\\varepsilon=${e}\\). Parametro \\(b\\) del rumore?`, b, `\\(\\Delta q/\\varepsilon=${s}/${e}=${r(b)}\\).`);
    return num(`Con \\(\\varepsilon=${e}\\), rapporto massimo fra le probabilità della stessa risposta su due dataset adiacenti?`, Math.exp(e), `\\(e^{${e}}=${r(Math.exp(e))}\\).`);
  } },
  { id: "kanon", ch: 42, name: "k-anonymity", make() {
    const n = ri(8, 12), g = arr(n, () => `${pick(["2*", "3*"])} ${pick(["M", "F"])}`), c = {}; g.forEach((x) => (c[x] = (c[x] || 0) + 1)); const v = Math.min(...Object.values(c)); return num(`Quasi-identificatori (età, sesso) di ${n} righe: ${g.join(" · ")}. Massimo \\(k\\) per cui la tabella è k-anonima?`, v, `${Object.entries(c).map(([a, b]) => `${a}: ${b}`).join("; ")}. Conta il gruppo più piccolo.`, "", 0);
  } },
  { id: "shapley", ch: 44, name: "Valore di Shapley", make() {
    const v = [0, ri(1, 12), ri(1, 12), 0].map((x) => x); v[3] = ri(4, 24); const p = (v[1] + v[3] - v[2]) / 2; return num(`\\(v(\\emptyset)=0\\), \\(v(A)=${v[1]}\\), \\(v(B)=${v[2]}\\), \\(v(AB)=${v[3]}\\). \\(\\varphi_A\\)?`, p, `\\(\\frac{(${v[1]}-0)+(${v[3]}-${v[2]})}2=${r(p)}\\). \\(\\varphi_B=${r(v[3] - p)}\\), somma \\(${v[3]}\\).`);
  } },
];
