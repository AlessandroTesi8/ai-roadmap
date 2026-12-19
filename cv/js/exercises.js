// Esercizi numerici infiniti: ogni generatore estrae dati nuovi e restituisce domanda, valore e svolgimento.
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const r = (v, d = 3) => Number(v.toFixed(d));
const num = (q, value, html, unit = "", tol) => ({ type: "num", q, value: r(value), tol: tol ?? Math.max(0.011, Math.abs(value) * 0.006), unit, why: html });
const sg = (v) => (v < 0 ? `(${v})` : `${v}`);

export const EXERCISES = [
  { id: "pinhole", ch: 3, name: "Proiezione pinhole", make() {
    const f = pick([24, 35, 50, 85, 100]), Y = pick([0.5, 1, 1.5, 1.8, 2, 3]), Z = pick([2, 4, 5, 8, 10, 20]);
    return num(`Un oggetto alto \\(${Y}\\) m è a \\(Z=${Z}\\) m, focale \\(f=${f}\\) mm. Quanto è alto sul sensore?`, f * Y / Z, `\\(y=f\\,Y/Z=${f}\\cdot${Y}/${Z}=${r(f * Y / Z)}\\) mm.`, "mm");
  } },
  { id: "distanza", ch: 3, name: "Distanza dalla dimensione nota", make() {
    const f = pick([35, 50, 100]), Y = pick([1.5, 1.8, 2, 4]), Z = pick([4, 5, 10, 20, 25]), y = r(f * Y / Z);
    return num(`Sai che un oggetto è alto \\(${Y}\\) m. Sul sensore misura \\(${y}\\) mm, con \\(f=${f}\\) mm. A che distanza è?`, f * Y / y, `\\(Z=f\\,Y/y=${f}\\cdot${Y}/${y}=${r(f * Y / y, 2)}\\) m. La dimensione nota è il prior che risolve l'ambiguità.`, "m", 0.06);
  } },
  { id: "pixel", ch: 3, name: "Da millimetri a pixel", make() {
    const a = pick([50, 100, 150, 200]), m0 = pick([500, 1000, 1500, 2000]), y = ri(-8, 8) / 2, m = -a * y + m0;
    return num(`\\(a=${a}\\) px/mm, \\(m_0=${m0}\\), \\(y=${y}\\) mm. Quanto vale la riga \\(m\\)?`, m, `\\(m=-a\\,y+m_0=-${a}\\cdot${sg(y)}+${m0}=${m}\\).`, "px", 0.5);
  } },
  { id: "stereo", ch: 1, name: "Profondità da disparità", make() {
    const f = pick([400, 500, 800, 1000]), b = pick([0.05, 0.1, 0.12, 0.2]), d = pick([4, 5, 8, 10, 16, 20, 25]);
    return num(`Stereo a camere parallele: \\(f=${f}\\) px, \\(b=${b}\\) m, disparità \\(${d}\\) px. Quanto vale \\(Z\\)?`, f * b / d, `\\(Z=fb/d=${f}\\cdot${b}/${d}=${r(f * b / d)}\\) m.`, "m");
  } },
  { id: "lambert", ch: 2, name: "Lambert", make() {
    const a = pick([0.2, 0.4, 0.5, 0.8]), l = pick([50, 100, 150, 200]), [t, c] = pick([[0, 1], [30, 0.866], [45, 0.7071], [60, 0.5], [90, 0], [120, 0]]);
    return num(`Superficie lambertiana: \\(a=${a}\\), \\(l_{in}=${l}\\), angolo luce-normale \\(${t}^\\circ\\). Quanto vale \\(l_{out}\\)?`, a * l * c, t > 90 ? `Il coseno è negativo: la luce arriva da dietro, quindi \\(\\max(0,\\cdot)=0\\).` : `\\(${a}\\cdot${l}\\cdot\\cos${t}^\\circ=${r(a * l * c, 2)}\\).`, "", Math.max(0.1, a * l * 0.005));
  } },
  { id: "phong", ch: 2, name: "Phong", make() {
    const ka = pick([2, 5, 10]), d = pick([20, 30, 40, 60]), ks = pick([0.2, 0.4, 0.5]), l = 100, c = pick([0.9, 0.8, 0.95]), al = pick([2, 4, 10]), v = ka + d + ks * l * c ** al;
    return num(`Phong: \\(k_a=${ka}\\), termine diffuso \\(${d}\\), \\(k_s=${ks}\\), \\(l_{in}=${l}\\), \\(\\mathbf r\\cdot\\mathbf q=${c}\\), \\(\\alpha=${al}\\). Totale?`, v, `\\(${ka}+${d}+${ks}\\cdot${l}\\cdot${c}^{${al}}=${ka}+${d}+${r(ks * l * c ** al, 2)}=${r(v, 2)}\\).`, "", 0.15);
  } },
  { id: "conv", ch: 6, name: "Convoluzione 1D", make() {
    const f = Array.from({ length: 4 }, () => ri(0, 6)), h = pick([[1, 0, -1], [1, 2, 1], [1, -1], [1, 1, 1], [2, -1]]), n = ri(0, f.length + h.length - 2);
    const t = f.map((v, i) => [v, h[n - i], i]).filter((x) => x[1] !== undefined), v = t.reduce((s, x) => s + x[0] * x[1], 0);
    return num(`\\(f=[${f}]\\), \\(h=[${h}]\\), convoluzione full. Quanto vale \\((f*h)[${n}]\\)?`, v, `\\(${t.map((x) => `f[${x[2]}]h[${n - x[2]}]`).join("+")}=${t.map((x) => `${x[0]}\\cdot${sg(x[1])}`).join("+")}=${v}\\).`, "", 0);
  } },
  { id: "kernel", ch: 6, name: "Kernel 3×3 su una patch", make() {
    const K = pick([["Laplaciano a 5 punti", [0, 1, 0, 1, -4, 1, 0, 1, 0], 1], ["Sobel \\(S_x\\) (correlazione)", [-1, 0, 1, -2, 0, 2, -1, 0, 1], 1], ["box", Array(9).fill(1), 9], ["binomiale \\([1,2,1]^T[1,2,1]/16\\)", [1, 2, 1, 2, 4, 2, 1, 2, 1], 16]]);
    const p = Array.from({ length: 9 }, () => ri(0, 9)), s = p.reduce((a, v, i) => a + v * K[1][i], 0);
    const M = [0, 3, 6].map((i) => p.slice(i, i + 3).join("&")).join("\\\\");
    return num(`Applica ${K[0]} al centro di \\(\\begin{pmatrix}${M}\\end{pmatrix}\\).`, s / K[2], `Somma pesata: \\(${s}\\)${K[2] > 1 ? `, divisa per ${K[2]}: \\(${r(s / K[2])}\\)` : ""}.`);
  } },
  { id: "dft", ch: 7, name: "DFT con N = 4", make() {
    const x = Array.from({ length: 4 }, () => ri(0, 5)), u = ri(0, 3), part = u % 2 ? pick(["re", "im"]) : "re";
    const re = [x[0] + x[1] + x[2] + x[3], x[0] - x[2], x[0] - x[1] + x[2] - x[3], x[0] - x[2]][u], im = [0, x[3] - x[1], 0, x[1] - x[3]][u];
    const w = ["1,1,1,1", "1,-j,-1,j", "1,-1,1,-1", "1,j,-1,-j"][u];
    return num(`\\(x=[${x}]\\). Quanto vale la parte ${part === "re" ? "reale" : "immaginaria"} di \\(X[${u}]\\)?`, part === "re" ? re : im, `Pesi \\([${w}]\\): \\(X[${u}]=${re}${im < 0 ? "-" : "+"}${Math.abs(im)}j\\).`, "", 0);
  } },
  { id: "tikhonov", ch: 4, name: "Guadagno regolarizzato", make() {
    const s = pick([0.1, 0.2, 0.5, 1]), l = pick([0.01, 0.1, 0.5]), g = s / (s * s + l);
    return num(`Valore singolare \\(\\sigma=${s}\\), \\(\\lambda=${l}\\). Guadagno \\(\\sigma/(\\sigma^2+\\lambda)\\) dell'inversa regolarizzata?`, g, `\\(${s}/(${r(s * s, 4)}+${l})=${r(g)}\\), contro \\(1/\\sigma=${r(1 / s)}\\) dell'inversa esatta.`);
  } },
  { id: "sigma", ch: 9, name: "Composizione di gaussiane", make() {
    const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [1, 2, Math.sqrt(5)], [2, 3, Math.sqrt(13)]]);
    return Math.random() < 0.5
      ? num(`Blur con \\(\\sigma=${a}\\), poi con \\(\\sigma=${b}\\). Qual è il \\(\\sigma\\) equivalente?`, c, `\\(\\sqrt{${a}^2+${b}^2}=${r(c)}\\): si sommano le varianze.`)
      : num(`Immagine sfocata con \\(\\sigma=${a}\\). Vuoi \\(\\sigma=${r(c)}\\). Che blur aggiungi?`, b, `\\(\\sqrt{${r(c)}^2-${a}^2}=${b}\\).`, "", 0.02);
  } },
  { id: "risposta", ch: 9, name: "Risposta in frequenza", make() {
    const [wn, w] = pick([["0", 0], ["\\pi/3", Math.PI / 3], ["\\pi/2", Math.PI / 2], ["2\\pi/3", 2 * Math.PI / 3], ["\\pi", Math.PI]]);
    const [n, h, s] = pick([["[1,1,1]/3", (1 + 2 * Math.cos(w)) / 3, "(1+2\\cos\\omega)/3"], ["[1,2,1]/4", (1 + Math.cos(w)) / 2, "(1+\\cos\\omega)/2"], ["[1,-2,1]", 2 * Math.cos(w) - 2, "2\\cos\\omega-2"], ["[-1,3,-1]", 3 - 2 * Math.cos(w), "3-2\\cos\\omega"]]);
    return num(`Kernel centrato \\(${n}\\). Quanto vale \\(H(\\omega)\\) in \\(\\omega=${wn}\\)?`, h, `\\(H(\\omega)=${s}=${r(h)}\\).`);
  } },
  { id: "rumore", ch: 10, name: "Rumore dopo un filtro", make() {
    const v = pick([4, 8, 16, 36]), [n, k] = pick([["[1,-1]", 2], ["\\tfrac12[1,0,-1]", 0.5], ["[1,2,1]/4", 0.375], ["[1,1,1]/3", 1 / 3], ["[1,-2,1]", 6]]);
    return num(`Rumore bianco di varianza \\(${v}\\), filtro \\(${n}\\). Varianza in uscita?`, v * k, `\\(\\sigma^2\\sum h^2=${v}\\cdot${r(k)}=${r(v * k)}\\).`);
  } },
  { id: "gradiente", ch: 10, name: "Modulo e direzione", make() {
    const [x, y] = pick([[3, 4], [6, 8], [5, 12], [10, 10], [10, 0], [0, 7], [-4, 3], [-5, 5]]);
    return Math.random() < 0.5
      ? num(`\\(G_x=${x}\\), \\(G_y=${y}\\). Modulo del gradiente?`, Math.hypot(x, y), `\\(\\sqrt{${sg(x)}^2+${y}^2}=${r(Math.hypot(x, y))}\\).`)
      : num(`\\(G_x=${x}\\), \\(G_y=${y}\\). Orientazione in gradi, con atan2?`, Math.atan2(y, x) * 180 / Math.PI, `\\(\\operatorname{atan2}(${y},${x})=${r(Math.atan2(y, x) * 180 / Math.PI, 1)}^\\circ\\). Attenzione al quadrante.`, "°", 0.6);
  } },
  { id: "sharp", ch: 11, name: "Sharpening", make() {
    const a = [ri(0, 10), ri(0, 10), ri(0, 10)], b = (a[0] + 2 * a[1] + a[2]) / 4;
    return num(`\\(\\ell=[${a}]\\), blur \\([1,2,1]/4\\). Valore centrale dopo lo sharpening \\(2\\ell-g*\\ell\\)?`, 2 * a[1] - b, `Blur \\(=${b}\\); \\(2\\cdot${a[1]}-${b}=${2 * a[1] - b}\\).`);
  } },
  { id: "log", ch: 11, name: "Picco del LoG", make() {
    const s = pick([1, 2, 3, 4, 5]), T = 2 * Math.PI * s / Math.SQRT2;
    return num(`LoG con \\(\\sigma=${s}\\). A quale periodo, in pixel, risponde di più?`, T, `\\(\\omega^*=\\sqrt2/\\sigma\\), periodo \\(2\\pi/\\omega^*=${r(T, 2)}\\) pixel.`, "px", 0.12);
  } }
];
