// Esercizi numerici infiniti: ogni generatore estrae dati nuovi e restituisce domanda, valore e svolgimento.
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const r = (v, d = 3) => Number(v.toFixed(d));
const num = (q, value, why, unit = "", tol) => ({ type: "num", q, value: r(value, 4), tol: tol ?? Math.max(0.011, Math.abs(value) * 0.006), unit, why });

export const EXERCISES = [
  { id: "limite", ch: 1, name: "Limite del learning rate", make() {
    const h = pick([0.5, 2, 4, 5, 8, 10, 20]);
    return num(`Parabola \\(L=\\tfrac12 h\\theta^2\\) con \\(h=${h}\\). Oltre quale \\(\\eta\\) la discesa diverge?`, 2 / h, `\\(|1-\\eta h|<1\\iff\\eta<2/h=${r(2 / h, 4)}\\).`, "", 0.001);
  } },
  { id: "kappa", ch: 1, name: "Valle stretta", make() {
    const k = pick([10, 20, 50, 100, 200, 1000]);
    return num(`\\(\\kappa=${k}\\), \\(\\eta=1/h_{\\max}\\). Di che fattore si riduce l'errore lungo la direzione piatta a ogni passo?`, 1 - 1 / k, `\\(1-h_{\\min}/h_{\\max}=1-1/${k}\\).`, "", 0.0005);
  } },
  { id: "momentum", ch: 1, name: "Amplificazione del momentum", make() {
    const b = pick([0.5, 0.8, 0.9, 0.95, 0.98, 0.99]);
    return num(`Momentum con \\(\\beta=${b}\\). Di quante volte amplifica un gradiente costante?`, 1 / (1 - b), `\\(1/(1-\\beta)=${r(1 / (1 - b), 2)}\\).`);
  } },
  { id: "bias", ch: 2, name: "Correzione del bias", make() {
    const b = pick([0.9, 0.99, 0.999]), t = pick([1, 2, 5, 10, 20, 100]);
    return num(`\\(\\beta_2=${b}\\), passo \\(t=${t}\\). Quanto vale il fattore \\(1-\\beta_2^t\\)?`, 1 - b ** t, `\\(1-${b}^{${t}}=${r(1 - b ** t, 5)}\\): \\(v_t\\) va diviso per questo numero.`, "", Math.max(0.00005, (1 - b ** t) * 0.01));
  } },
  { id: "primo", ch: 2, name: "Primo passo senza correzione", make() {
    const b1 = pick([0.8, 0.9, 0.95]), b2 = pick([0.99, 0.999, 0.9999]);
    const v = (1 - b1) / Math.sqrt(1 - b2);
    return num(`Senza correzione del bias, con \\(\\beta_1=${b1}\\), \\(\\beta_2=${b2}\\), quanto vale \\(m_1/\\sqrt{v_1}\\) per \\(g>0\\)?`, v, `\\(m_1=(1-\\beta_1)g\\), \\(v_1=(1-\\beta_2)g^2\\): \\((1-\\beta_1)/\\sqrt{1-\\beta_2}=${r(v, 3)}\\). Con la correzione sarebbe 1.`);
  } },
  { id: "decay", ch: 2, name: "Weight decay di AdamW", make() {
    const l = pick([0.1, 0.01, 0.05]), e = pick([0.001, 0.003, 0.01]), n = pick([1, 10, 100]);
    const v = (1 - e * l) ** n;
    return num(`AdamW con \\(\\eta\\lambda=${e}\\cdot${l}\\) e gradiente nullo. Che frazione del peso resta dopo ${n} passi?`, v, `\\((1-${r(e * l, 5)})^{${n}}=${r(v, 5)}\\).`, "", 0.0005);
  } },
  { id: "phi", ch: 3, name: "Polinomio di Newton–Schulz", make() {
    const [k, nm] = pick([[[2, -1.5, 0.5], "(2, −1.5, 0.5)"], [[3.4445, -4.775, 2.0315], "di Muon"]]), x = pick([0.05, 0.1, 0.2, 0.5, 0.8, 1]);
    const v = k[0] * x + k[1] * x ** 3 + k[2] * x ** 5;
    return num(`Coefficienti ${nm}. Quanto vale \\(\\varphi(${x})=ax+bx^3+cx^5\\)?`, v, `\\(${k[0]}\\cdot${x}${k[1] < 0 ? "" : "+"}${k[1]}\\cdot${x}^3+${k[2]}\\cdot${x}^5=${r(v, 4)}\\).`, "", 0.002);
  } },
  { id: "overhead", ch: 3, name: "Costo di Muon", make() {
    const m = pick([512, 768, 1024, 2048, 4096]), B = pick([262144, 524288, 1048576, 4194304]);
    const v = (100 * 5 * m) / B;
    return num(`\\(m=${m}\\), batch \\(B=${B}\\) token, \\(T=5\\). Sovraccarico \\(Tm/B\\) in percentuale?`, v, `\\(5\\cdot${m}/${B}=${r(v / 100, 5)}\\), cioè ${r(v, 3)}%.`, "%", Math.max(0.005, v * 0.01));
  } },
  { id: "tele", ch: 4, name: "Fattore di teletrasporto", make() {
    const f = pick([0.004, 0.008, 0.002, 0.016]), p = pick([0.0005, 0.001, 0.002, 0.004]);
    const v = (f / p) ** (1 / 6);
    return num(`Gradiente relativo in ingresso ${f}, in uscita ${p}. Quanto vale \\(c_k^*\\)?`, v, `\\((${f}/${p})^{1/6}=${r(f / p, 3)}^{1/6}=${r(v, 4)}\\).`, "", 0.003);
  } },
  { id: "lambda", ch: 4, name: "λ di Eigen-SWA", make() {
    const z = pick([-2, -1, -0.5, 0, 0.5, 1, 2]), s = 1 / (1 + Math.exp(-z)), v = -0.2 + 1.2 * s;
    return num(`Una direzione ha \\(\\mathrm{zscore}(\\log v)=${z}\\). Quanto vale \\(\\lambda=-0.2+1.2\\,\\sigma(z)\\)?`, v, `\\(\\sigma(${z})=${r(s, 4)}\\), quindi \\(\\lambda=${r(v, 4)}\\).`, "", 0.003);
  } },
];
