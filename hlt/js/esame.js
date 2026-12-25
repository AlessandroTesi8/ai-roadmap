// Simulazione d'esame: test fissi con timer, risposte modificabili, correzione solo dopo la consegna.
// I test stanno in labs/esami.json: { minutes, pass, rules: [...], tests: [{ id, name, badge?, note?, questions: [...] }] }.
// Una domanda: { q, pre?, table?, q2?, options: [4], ok: indice, why, lesson?, ref? }. Il testo è semplice, senza HTML.
const LETTERS = "ABCD";

export function createExamView({ view, data, ns, chapters }) {
  const KEY = `${ns.replace(/[^a-z0-9_-]+/gi, "_").toLowerCase()}_esami_v1`;
  let timer = 0;

  const load = () => {
    try {
      return { running: null, done: {}, ...JSON.parse(localStorage.getItem(KEY)) };
    } catch {
      return { running: null, done: {} };
    }
  };
  let state = load();
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  };

  const h = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const btn = (text, fn, ghost) => {
    const b = h("button", `qz-btn${ghost ? " qz-ghost" : ""}`, text);
    b.type = "button";
    b.addEventListener("click", fn);
    return b;
  };
  const clock = (ms) => {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  };
  const score = (test, answers) => test.questions.filter((q, i) => answers[i] === q.ok).length;
  const stop = () => {
    clearInterval(timer);
    timer = 0;
    window.onbeforeunload = null;
  };
  const clear = () => {
    stop();
    view.replaceChildren();
    window.scrollTo(0, 0);
  };

  function questionText(q, i) {
    const box = h("div", "ex-text");
    const p = h("p", "qz-q");
    p.append(h("span", "ex-num", `${i + 1}.`), ` ${q.q}`);
    p.id = `ex-q${i}`;
    box.append(p);
    if (q.pre) box.append(h("pre", "ex-pre", q.pre));
    if (q.table) {
      const wrap = h("div", "rp-scroll");
      const t = h("table", "ex-table");
      q.table.forEach((r, ri) => {
        const tr = h("tr");
        r.forEach((c, ci) => tr.append(h(ri === 0 || (ci === 0 && q.table[0][0] === "") ? "th" : "td", "", c)));
        t.append(tr);
      });
      wrap.append(t);
      box.append(wrap);
    }
    if (q.q2) box.append(h("p", "qz-q", q.q2));
    return box;
  }

  function submit(auto) {
    const run = state.running;
    const test = data.tests.find((t) => t.id === run.id);
    const used = Math.min(Date.now(), run.end) - run.start;
    const entry = { answers: run.answers, score: score(test, run.answers), used, at: Date.now(), auto: Boolean(auto) };
    (state.done[run.id] ||= []).push(entry);
    state.running = null;
    save();
    review(test, entry);
  }

  function home() {
    clear();
    view.append(h("p", "rp-note", `${data.tests[0].questions.length} domande, ${data.minutes} minuti, sufficienza a ${data.pass}. Una sola risposta giusta, gli errori non tolgono punti. Libro chiuso, niente calcolatrice. Le soluzioni compaiono solo dopo la consegna.`));
    const list = h("div", "ex-list");
    data.tests.forEach((t) => {
      const tries = state.done[t.id] || [];
      const last = tries.at(-1);
      const card = h("section", `ex-card${t.badge ? " is-official" : ""}`);
      const head = h("div", "ex-card-head");
      head.append(h("h2", "", t.name));
      if (t.badge) head.append(h("span", "ex-badge", t.badge));
      card.append(head);
      if (t.note) card.append(h("p", "rp-note", t.note));
      card.append(h("p", "ex-last", last ? `Ultimo: ${last.score} su ${t.questions.length}, ${last.score >= data.pass ? "superato" : "non superato"} (${tries.length} ${tries.length === 1 ? "prova" : "prove"})` : "Mai fatto"));
      const row = h("div", "rp-row");
      row.append(btn(last ? "Rifai" : "Inizia", () => {
        const now = Date.now();
        state.running = { id: t.id, start: now, end: now + data.minutes * 60000, answers: t.questions.map(() => null), flags: [] };
        save();
        run();
      }));
      if (last) row.append(btn("Rivedi la correzione", () => review(t, last), true));
      card.append(row);
      list.append(card);
    });
    view.append(list);
  }

  function run() {
    clear();
    const r = state.running;
    const test = data.tests.find((t) => t.id === r.id);
    const bar = h("div", "ex-bar");
    const time = h("strong", "ex-time");
    time.setAttribute("role", "timer");
    const count = h("span", "ex-count");
    const live = h("span", "ex-live");
    live.setAttribute("aria-live", "polite");
    const nav = h("nav", "ex-nav");
    nav.setAttribute("aria-label", "Vai alla domanda");
    const confirmBox = h("div", "ex-confirm");
    confirmBox.hidden = true;
    const askSubmit = () => {
      const empty = r.answers.filter((a) => a === null).length;
      confirmBox.replaceChildren(
        h("p", "", empty ? `Hai lasciato ${empty === 1 ? "una domanda" : `${empty} domande`} senza risposta. Un errore non toglie punti: conviene rispondere a tutto.` : "Hai risposto a tutto. Dopo la consegna non puoi più cambiare."),
        btn("Consegna ora", () => submit(false)),
        btn("Continua il test", () => { confirmBox.hidden = true; }, true)
      );
      confirmBox.hidden = false;
      confirmBox.querySelector("button").focus({ preventScroll: true });
    };
    const top = h("div", "ex-bar-top");
    top.append(time, count, btn("Consegna", askSubmit), live);
    bar.append(top, nav, confirmBox);
    view.append(bar, h("h2", "", test.name));

    const paint = () => {
      count.textContent = `${r.answers.filter((a) => a !== null).length} su ${r.answers.length} risposte`;
      [...nav.children].forEach((b, i) => {
        b.classList.toggle("is-done", r.answers[i] !== null);
        b.classList.toggle("is-flag", r.flags.includes(i));
        b.setAttribute("aria-label", `Domanda ${i + 1}${r.answers[i] !== null ? ", risposta data" : ""}${r.flags.includes(i) ? ", da rivedere" : ""}`);
      });
    };

    test.questions.forEach((q, i) => {
      const jump = h("button", "ex-dot", String(i + 1));
      jump.type = "button";
      const card = h("section", "qz ex-q");
      jump.addEventListener("click", () => card.scrollIntoView({ block: "start" }));
      nav.append(jump);
      card.append(questionText(q, i));
      const group = h("div", "qz-body");
      group.setAttribute("role", "radiogroup");
      group.setAttribute("aria-labelledby", `ex-q${i}`);
      q.options.forEach((o, k) => {
        const lab = h("label", "ex-opt");
        const inp = h("input");
        inp.type = "radio";
        inp.name = `ex-${i}`;
        inp.checked = r.answers[i] === k;
        inp.addEventListener("change", () => {
          r.answers[i] = k;
          save();
          paint();
        });
        lab.append(inp, h("span", "ex-letter", LETTERS[k]), h("span", "", o));
        group.append(lab);
      });
      const tools = h("div", "ex-tools");
      const flag = h("button", "rp-chip", "Da rivedere");
      flag.type = "button";
      flag.setAttribute("aria-pressed", String(r.flags.includes(i)));
      flag.addEventListener("click", () => {
        r.flags = r.flags.includes(i) ? r.flags.filter((x) => x !== i) : [...r.flags, i];
        flag.setAttribute("aria-pressed", String(r.flags.includes(i)));
        save();
        paint();
      });
      const wipe = h("button", "rp-chip", "Togli risposta");
      wipe.type = "button";
      wipe.addEventListener("click", () => {
        r.answers[i] = null;
        group.querySelectorAll("input").forEach((x) => { x.checked = false; });
        save();
        paint();
      });
      tools.append(flag, wipe);
      card.append(group, tools);
      view.append(card);
    });

    const end = h("div", "rp-row");
    end.append(btn("Consegna", askSubmit), btn("Abbandona senza correzione", (e) => {
      if (e.target.dataset.sure) {
        state.running = null;
        save();
        home();
      } else {
        e.target.dataset.sure = "1";
        e.target.textContent = "Sicuro? Le risposte vanno perse";
      }
    }, true));
    view.append(end);

    let warned = false;
    const tick = () => {
      const left = r.end - Date.now();
      time.textContent = clock(left);
      bar.classList.toggle("is-late", left < 10 * 60000);
      if (left < 10 * 60000 && !warned) {
        warned = true;
        live.textContent = "Meno di 10 minuti";
      }
      if (left <= 0) submit(true);
    };
    paint();
    window.onbeforeunload = (e) => e.preventDefault();
    timer = setInterval(tick, 500);
    tick();
  }

  function review(test, entry) {
    clear();
    const n = test.questions.length;
    const ok = entry.score >= data.pass;
    const top = h("section", `ex-result ${ok ? "is-ok" : "is-no"}`);
    top.append(
      h("h2", "", `${entry.score} su ${n}: ${ok ? "superato" : "non superato"}`),
      h("p", "", `${entry.auto ? "Tempo scaduto, consegna automatica" : `Tempo usato: ${clock(entry.used)}`}. Servono ${data.pass} risposte giuste.`)
    );
    const row = h("div", "rp-row");
    let only = false;
    const filter = btn("Mostra solo gli errori", () => {
      only = !only;
      filter.textContent = only ? "Mostra tutte" : "Mostra solo gli errori";
      view.querySelectorAll(".ex-q[data-ok='1']").forEach((c) => { c.hidden = only; });
    }, true);
    row.append(btn("Torna ai test", home), filter);
    view.append(h("p", "rp-note", test.name), top, row);
    test.questions.forEach((q, i) => {
      const a = entry.answers[i];
      const good = a === q.ok;
      const card = h("section", "qz ex-q");
      card.dataset.ok = good ? "1" : "0";
      card.append(questionText(q, i));
      const list = h("div", "qz-body");
      q.options.forEach((o, k) => {
        const line = h("div", `ex-opt is-fixed${k === q.ok ? " is-ok" : k === a ? " is-no" : ""}`);
        line.append(h("span", "ex-letter", LETTERS[k]), h("span", "", o));
        if (k === q.ok) line.append(h("em", "ex-tag", k === a ? "✓ la tua, giusta" : "✓ giusta"));
        else if (k === a) line.append(h("em", "ex-tag", "✗ la tua"));
        list.append(line);
      });
      const why = h("div", "qz-why");
      if (a === null) why.append(h("strong", "", "Non hai risposto. "));
      why.append(q.why);
      card.append(list, why);
      const ch = chapters.find((c) => c.id === q.lesson);
      if (ch || q.ref) {
        const p = h("p", "rp-src ex-src");
        if (ch) {
          const link = h("a", "", `Rivedi il capitolo ${ch.chapter}, ${ch.title}`);
          link.href = `lesson.html?id=${ch.id}`;
          p.append(link);
        }
        if (q.ref) p.append(`${ch ? " · " : ""}${q.ref}`);
        card.append(p);
      }
      view.append(card);
    });
    view.append(btn("Torna ai test", home));
  }

  return {
    show() {
      state = load();
      if (state.running && !data.tests.some((t) => t.id === state.running.id)) state.running = null;
      if (state.running) run();
      else home();
    },
    stop
  };
}
