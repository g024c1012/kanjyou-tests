(function () {
  const CARDS = [
    { n: 0, name: "愚者", en: "The Fool" },
    { n: 1, name: "魔術師", en: "The Magician" },
    { n: 2, name: "女教皇", en: "The High Priestess" },
    { n: 3, name: "女帝", en: "The Empress" },
    { n: 4, name: "皇帝", en: "The Emperor" },
    { n: 5, name: "教皇", en: "The Hierophant" },
    { n: 6, name: "恋人", en: "The Lovers" },
    { n: 7, name: "戦車", en: "The Chariot" },
    { n: 8, name: "力", en: "Strength" },
    { n: 9, name: "隠者", en: "The Hermit" },
    { n: 10, name: "運命の輪", en: "Wheel of Fortune" },
    { n: 11, name: "正義", en: "Justice" },
    { n: 12, name: "吊るされた男", en: "The Hanged Man" },
    { n: 13, name: "死神", en: "Death" },
    { n: 14, name: "節制", en: "Temperance" },
    { n: 15, name: "悪魔", en: "The Devil" },
    { n: 16, name: "塔", en: "The Tower" },
    { n: 17, name: "星", en: "The Star" },
    { n: 18, name: "月", en: "The Moon" },
    { n: 19, name: "太陽", en: "The Sun" },
    { n: 20, name: "審判", en: "Judgement" },
    { n: 21, name: "世界", en: "The World" }
  ];

  const TOPICS = [
    { id: "today", label: "今日の運勢", slots: { 1: ["今日"], 3: ["朝", "昼", "夜"] } },
    { id: "love", label: "恋愛", slots: { 1: ["恋のいま"], 3: ["自分", "相手", "二人"] } },
    { id: "money", label: "金運", slots: { 1: ["お金の流れ"], 3: ["入る", "出る", "これから"] } },
    { id: "work", label: "仕事", slots: { 1: ["仕事の焦点"], 3: ["現状", "壁", "一手"] } }
  ];

  const INTRO = {
    "今日": "今日一日を、このカードで見ます。",
    "朝": "朝から昼前に出やすい流れです。",
    "昼": "日中の真ん中に出やすい流れです。",
    "夜": "夕方から夜にかけて出やすい流れです。",
    "恋のいま": "いまの恋を、このカードで見ます。",
    "自分": "自分側に出ているものです。",
    "相手": "相手側に出ているものです。",
    "二人": "二人のあいだに出ているものです。",
    "お金の流れ": "お金の流れを、このカードで見ます。",
    "入る": "入ってくる側の流れです。",
    "出る": "出ていく側の流れです。",
    "これから": "このあとのお金の流れです。",
    "仕事の焦点": "仕事の焦点を、このカードで見ます。",
    "現状": "いまの仕事の状態です。",
    "壁": "前に置かれている壁です。",
    "一手": "次に使う一手です。"
  };

  const READINGS = window.TAROT_READINGS || {};

  const topicsEl = document.getElementById("topics");
  const countsEl = document.getElementById("counts");
  const allowRevEl = document.getElementById("allow-rev");
  const resetBtn = document.getElementById("reset");
  const reshuffleBtn = document.getElementById("reshuffle");
  const hintEl = document.getElementById("hint");
  const deckEl = document.getElementById("deck");
  const drawnEl = document.getElementById("drawn");
  const picksEl = document.getElementById("picks");
  const readingEl = document.getElementById("reading");
  const codexEl = document.getElementById("codex");
  const detailEl = document.getElementById("codex-detail");

  let deck = [];
  let picks = [];
  let openN = null;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function src(n) {
    return "tarot/" + String(n).padStart(2, "0") + ".jpg";
  }

  function motion() {
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function count() {
    const el = document.querySelector('input[name="count"]:checked');
    return el && el.value === "1" ? 1 : 3;
  }

  function topic() {
    const el = document.querySelector('input[name="topic"]:checked');
    const id = el ? el.value : "today";
    return TOPICS.find((t) => t.id === id) || TOPICS[0];
  }

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function textOf(card, rev) {
    const pack = READINGS[card.n] && READINGS[card.n][topic().id];
    if (!pack) return "このカードの文章は、まだありません。";
    return rev ? pack.rev : pack.up;
  }

  function syncHint() {
    const need = count();
    const left = need - picks.length;
    const label = topic().label;
    resetBtn.disabled = picks.length === 0;
    if (left > 0) {
      hintEl.textContent = label + "で、" + need + "枚引きます。あと" + left + "枚、並べた中から選んでください。";
    } else {
      hintEl.textContent = need + "枚選びました。選び直すと、同じ並びからやり直せます。";
    }
  }

  function backHTML() {
    return '<span class="back-frame"><span class="back-paw"></span><span class="back-label">タロット</span></span>';
  }

  function renderDeck() {
    deckEl.replaceChildren();
    deck.forEach((draw, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "deck-btn" + (draw.taken ? " taken" : "");
      btn.dataset.i = String(i);
      btn.style.setProperty("--tilt", (((i * 17) % 5) - 2) * 0.7 + "deg");
      btn.disabled = draw.taken || picks.length >= count();
      btn.setAttribute("aria-label", draw.taken ? "選んだカード" : "裏向きのカード。選ぶ");
      btn.innerHTML = backHTML();
      btn.addEventListener("click", () => onPick(i));
      deckEl.appendChild(btn);
    });
  }

  function lockDeck() {
    const full = picks.length >= count();
    deckEl.querySelectorAll(".deck-btn").forEach((btn) => {
      const i = Number(btn.dataset.i);
      const taken = deck[i] && deck[i].taken;
      btn.disabled = taken || full;
      btn.classList.toggle("taken", !!taken);
      btn.setAttribute("aria-label", taken ? "選んだカード" : (full ? "枚数ぶん選び終わりました" : "裏向きのカード。選ぶ"));
    });
  }

  function renderPicks() {
    const labels = topic().slots[count()];
    drawnEl.hidden = picks.length === 0;
    picksEl.className = "picks n" + count();
    picksEl.replaceChildren();
    picks.forEach((di, i) => {
      const draw = deck[di];
      const fig = document.createElement("figure");
      fig.className = "big";
      fig.innerHTML =
        '<figcaption class="pos">' + esc(labels[i] || "") +
        '<span class="ori">' + (draw.rev ? "逆位置" : "正位置") + "</span></figcaption>" +
        '<div class="big-card' + (draw.rev ? " rev" : "") + '"><img src="' + src(draw.card.n) +
        '" alt="' + esc(draw.card.name) + '"></div>' +
        '<figcaption class="jpname">' + esc(draw.card.name) + "</figcaption>";
      picksEl.appendChild(fig);
    });
  }

  function renderReading() {
    if (!picks.length) {
      readingEl.replaceChildren();
      return;
    }
    const labels = topic().slots[count()];
    let html = "";
    picks.forEach((di, i) => {
      const draw = deck[di];
      const pos = labels[i] || "";
      html += '<article class="read-item">' +
        '<p class="read-kicker">' + esc(pos) + " ・ " + (draw.rev ? "逆位置" : "正位置") + "</p>" +
        "<h3>" + esc(draw.card.name) + "</h3>" +
        '<p class="intro">' + esc(INTRO[pos] || "") + "</p>" +
        "<p>" + esc(textOf(draw.card, draw.rev)) + "</p></article>";
    });
    if (picks.length === 3 && count() === 3) {
      const name = (di) => {
        const d = deck[di];
        return d.card.name + (d.rev ? "（逆）" : "");
      };
      html += '<p class="summary">' + esc(topic().label) + "の流れは、" + esc(name(picks[0])) +
        " から " + esc(name(picks[1])) + " を通って、" + esc(name(picks[2])) + " へ向かう読みです。</p>";
    }
    readingEl.innerHTML = html;
  }

  function onPick(i) {
    if (!deck[i] || deck[i].taken) return;
    if (picks.length >= count()) return;
    deck[i].taken = true;
    picks.push(i);
    renderPicks();
    renderReading();
    lockDeck();
    syncHint();
    if (picks.length === count()) {
      const behavior = motion() ? "smooth" : "auto";
      requestAnimationFrame(() => drawnEl.scrollIntoView({ behavior: behavior, block: "start" }));
    }
  }

  function resetPicks() {
    picks = [];
    deck.forEach((d) => { d.taken = false; });
    renderDeck();
    renderPicks();
    renderReading();
    syncHint();
  }

  function lay(scrollToDeck) {
    const allow = allowRevEl.checked;
    deck = shuffle(CARDS).map((card) => ({
      card: card,
      rev: !!(allow && Math.random() < 0.5),
      taken: false
    }));
    picks = [];
    renderDeck();
    renderPicks();
    renderReading();
    syncHint();
    if (scrollToDeck) {
      deckEl.scrollIntoView({ behavior: motion() ? "smooth" : "auto", block: "nearest" });
    }
  }

  function applyRevToUnpicked() {
    if (picks.length) return;
    const allow = allowRevEl.checked;
    deck.forEach((d) => { d.rev = !!(allow && Math.random() < 0.5); });
  }

  function showDetail(card, btn) {
    openN = card.n;
    codexEl.querySelectorAll(".mini").forEach((el) => el.setAttribute("aria-pressed", "false"));
    if (btn) btn.setAttribute("aria-pressed", "true");
    const t = topic();
    const pack = (READINGS[card.n] && READINGS[card.n][t.id]) || { up: "", rev: "" };
    const tabs = TOPICS.map((item) =>
      '<button type="button" class="topic-tab" data-topic="' + item.id + '" aria-pressed="' +
      (item.id === t.id ? "true" : "false") + '">' + esc(item.label) + "</button>"
    ).join("");
    detailEl.hidden = false;
    detailEl.innerHTML =
      '<div class="detail-head"><img src="' + src(card.n) + '" alt="' + esc(card.name) + '">' +
      "<div><h3>" + card.n + " " + esc(card.name) + "</h3>" +
      '<p class="en">' + esc(card.en) + "</p></div></div>" +
      '<div class="topic-tabs">' + tabs + "</div>" +
      '<div class="dirs"><div class="dir"><h4>正位置</h4><p>' + esc(pack.up) + "</p></div>" +
      '<div class="dir"><h4>逆位置</h4><p>' + esc(pack.rev) + "</p></div></div>";
    detailEl.querySelectorAll(".topic-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        const input = document.querySelector('input[name="topic"][value="' + tab.dataset.topic + '"]');
        if (!input) return;
        input.checked = true;
        input.dispatchEvent(new Event("change", { bubbles: true }));
      });
    });
  }

  function renderCodex() {
    CARDS.forEach((card) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mini";
      btn.setAttribute("aria-pressed", "false");
      btn.setAttribute("aria-label", card.n + " " + card.name);
      btn.innerHTML = '<img src="' + src(card.n) + '" alt="" loading="lazy">' +
        '<span class="mini-name">' + esc(card.name) + "</span>";
      btn.addEventListener("click", () => showDetail(card, btn));
      codexEl.appendChild(btn);
    });
  }

  topicsEl.addEventListener("change", () => {
    renderPicks();
    renderReading();
    syncHint();
    if (openN != null) {
      const card = CARDS.find((c) => c.n === openN);
      const btn = codexEl.querySelector('.mini[aria-label="' + card.n + " " + card.name + '"]');
      showDetail(card, btn);
    }
  });
  countsEl.addEventListener("change", resetPicks);
  allowRevEl.addEventListener("change", applyRevToUnpicked);
  resetBtn.addEventListener("click", resetPicks);
  reshuffleBtn.addEventListener("click", () => lay(true));

  renderCodex();
  lay(false);
})();
