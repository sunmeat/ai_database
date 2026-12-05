"use strict";

const stateKey = "firebase-ai-lab";
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(stateKey + ":" + key)) ?? fallback; }
  catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(stateKey + ":" + key, JSON.stringify(value)); }
  catch { /* The lessons remain usable when storage is disabled. */ }
}

const preference = matchMedia("(prefers-color-scheme: dark)");
const theme = document.querySelector("#theme");
let chosen = read("theme", null);
function setTheme() {
  const dark = chosen ?? preference.matches;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0a1019" : "#f6f8fb");
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  theme.setAttribute("aria-pressed", String(dark));
  theme.setAttribute("aria-label", dark ? "Увімкнути світлу тему" : "Увімкнути темну тему");
}
theme.addEventListener("click", () => {
  chosen = document.documentElement.dataset.theme !== "dark";
  write("theme", chosen);
  setTheme();
});
preference.addEventListener("change", setTheme);
setTheme();

const comparisonTable = document.querySelector(".table-scroll");
const compareSize = () => {
  if (comparisonTable.scrollWidth > comparisonTable.clientWidth) comparisonTable.tabIndex = 0;
  else comparisonTable.removeAttribute("tabindex");
};
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(compareSize).observe(comparisonTable); else compareSize();

const recommendations = {
  lead: "Почни з Firestore та серверного маршруту. Заявки мають бути доступні лише відповідальним людям.",
  chat: "Firestore зручний для історії й пагінації. Увімкни Firebase Auth і перевір членство в кімнаті в правилах.",
  presence: "Обери Realtime Database для станів з’єднання. Підготуй .info/connected та onDisconnect() і перевір дві вкладки.",
  catalog: "Почни з Firestore та фільтрів по полях документа. Закрий керування каталогом для звичайних користувачів.",
};
const scenario = document.querySelector("#scenario");
scenario.addEventListener("change", () => {
  document.querySelector("#choice").textContent = recommendations[scenario.value];
});

const feedback = document.querySelector("#feedback");
for (const button of document.querySelectorAll(".copy")) {
  button.addEventListener("click", async () => {
    const block = button.closest("details").querySelector("pre");
    try {
      await navigator.clipboard.writeText(block.textContent.trim());
      button.textContent = "Скопійовано";
      feedback.textContent = "Промпт скопійовано.";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(block);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      feedback.textContent = "Текст виділено. Натисни Ctrl+C або Cmd+C.";
    }
  });
}
const saved = read("checks", []);
const checks = new Set(Array.isArray(saved) ? saved : []);
for (const box of document.querySelectorAll("[data-check]")) {
  box.checked = checks.has(box.dataset.check);
  box.addEventListener("change", () => {
    if (box.checked) checks.add(box.dataset.check);
    else checks.delete(box.dataset.check);
    write("checks", [...checks]);
  });
}

// Preserve copy buttons, Supabase checklist and alternative chooser.
(() => {document.querySelectorAll(".copy-code").forEach(b=>b.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(b.previousElementSibling.textContent);b.textContent="Скопійовано"}catch{const r=document.createRange();r.selectNodeContents(b.previousElementSibling);const s=window.getSelection();s.removeAllRanges();s.addRange(r);b.textContent="Натисни Ctrl+C"}}));document.querySelectorAll("[data-learn-check]").forEach(b=>{const k="database-lab:"+b.dataset.learnCheck;try{b.checked=localStorage.getItem(k)==="1"}catch{}b.addEventListener("change",()=>{try{localStorage.setItem(k,b.checked?"1":"0")}catch{}})});const choice=document.querySelector("#alt-scenario-alt");const recommendations={chat:"Firebase RTDB або Firestore — швидкий старт для синхронізації; Supabase також підтримує Realtime.",crm:"Supabase або Neon — реляційні зв’язки та SQL-запити.",catalog:"MongoDB Atlas — документи з гнучкою структурою; PostgreSQL теж підтримує JSONB.",notes:"Turso — компактна SQL-база; Supabase зручний, якщо потрібна готова аутентифікація.",cache:"Upstash Redis — TTL, кеш та лічильники; основні дані зберігай в окремій БД."};choice?.addEventListener("change",()=>document.querySelector("#alt-choice-alt").textContent=recommendations[choice.value]);})();

/* Single-page course navigation and manual learning progress. */
(() => {
  const articles = Array.from(document.querySelectorAll("article[data-topic]"));
  const links = new Map(Array.from(document.querySelectorAll("[data-topic-link]"), a => [a.dataset.topicLink, a]));
  const topicIds = new Set(articles.map(a => a.id));
  const key = "database-ai-lab:completed-topics:v1";
  const saved = (() => { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; } })();
  const completed = new Set(Array.isArray(saved) ? saved.filter(id => topicIds.has(id)) : []);
  const inputs = Array.from(document.querySelectorAll("[data-topic-check]"));
  const sidebar = document.getElementById("sidebar");
  const navigation = document.getElementById("navigation");
  const toggle = document.getElementById("menu-toggle");
  const close = document.getElementById("menu-close");
  const backdrop = document.getElementById("menu-backdrop");
  const mobile = matchMedia("(max-width: 900px)");
  const header = document.querySelector(".top");
  let activeId = "";
  let pending = false;
  let scrollTarget = null;
  let settleTimer = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const topicMap = new Map(articles.map(a => [a.id,a]));
  const offset = () => header.getBoundingClientRect().bottom + 18;
  const desiredY = dest => Math.max(0, Math.min(Math.round(dest.getBoundingClientRect().top + window.scrollY - offset()), Math.max(0, document.documentElement.scrollHeight - window.innerHeight)));
  function cancelJump(){ scrollTarget = null; clearTimeout(settleTimer); }
  function finishJump(){ if(!scrollTarget)return; const dest=scrollTarget; cancelJump(); const y=desiredY(dest); if(Math.abs(window.scrollY-y)>1) window.scrollTo({top:y,behavior:"instant"}); schedule(); }
  for(const name of ["wheel","touchstart","pointerdown"]) addEventListener(name, e=>{if(!sidebar.contains(e.target))cancelJump();},{passive:true});
  addEventListener("keydown",e=>{if(["PageUp","PageDown","Home","End","ArrowUp","ArrowDown"," "].includes(e.key)&&!["INPUT","SELECT","BUTTON","TEXTAREA"].includes(e.target?.tagName))cancelJump();});
  function renderProgress() {
    for (const input of inputs) {
      const done = completed.has(input.dataset.topicCheck);
      input.checked = done;
      input.closest(".topic-nav-row")?.classList.toggle("is-complete", done);
    }
    for (const el of document.querySelectorAll("[data-done-label]")) el.textContent = completed.has(el.dataset.doneLabel) ? "✓ Опрацьовано" : "";
    for (const a of articles) a.classList.toggle("is-complete", completed.has(a.id));
    document.getElementById("progress-count").textContent = completed.size + " / " + articles.length;
    document.getElementById("course-progress").max = articles.length;
    document.getElementById("course-progress").value = completed.size;
  }
  for (const input of inputs) input.addEventListener("change", () => {
    const id = input.dataset.topicCheck;
    if (input.checked) completed.add(id); else completed.delete(id);
    try { localStorage.setItem(key, JSON.stringify([...completed])); } catch {}
    renderProgress();
  });
  window.addEventListener("storage", e => {
    if (e.key !== key && e.key !== null) return;
    try { const value = JSON.parse(localStorage.getItem(key) || "[]"); completed.clear(); if (Array.isArray(value)) for (const id of value) if (topicIds.has(id)) completed.add(id); renderProgress(); } catch {}
  });
  renderProgress();
  function setMenu(open, restoreFocus = false) {
    toggle.hidden = !mobile.matches;
    close.hidden = !mobile.matches;
    const expanded = mobile.matches && open;
    sidebar.classList.toggle("menu-open", expanded);
    backdrop.hidden = !expanded;
    document.body.classList.toggle("menu-is-open", expanded);
    toggle.setAttribute("aria-expanded", String(expanded));
    sidebar.inert = mobile.matches && !expanded;
    if (expanded) { close.focus({preventScroll:true}); revealActive(); }
    else if (restoreFocus && mobile.matches) toggle.focus({preventScroll:true});
  }
  toggle.addEventListener("click", () => setMenu(!sidebar.classList.contains("menu-open"), true));
  close.addEventListener("click", () => setMenu(false, true));
  backdrop.addEventListener("click", () => setMenu(false, true));
  mobile.addEventListener("change", () => setMenu(false));
  document.addEventListener("keydown", e => {
    if (!sidebar.classList.contains("menu-open")) return;
    if (e.key === "Escape") { e.preventDefault(); setMenu(false, true); }
    if (e.key === "Tab") {
      const focusable = [toggle, ...sidebar.querySelectorAll("button, a[href], input")].filter(el => !el.disabled);
      const i = focusable.indexOf(document.activeElement);
      if (e.shiftKey && i === 0) { e.preventDefault(); focusable[focusable.length - 1].focus(); }
      else if (!e.shiftKey && i === focusable.length - 1) { e.preventDefault(); focusable[0].focus(); }
    }
  });
  function revealActive() {
    if (mobile.matches && !sidebar.classList.contains("menu-open")) return;
    const row = links.get(activeId)?.closest(".topic-nav-row");
    if (!row) return;
    const r = row.getBoundingClientRect(), n = navigation.getBoundingClientRect();
    if (r.top < n.top + 6) navigation.scrollTop += r.top - n.top - 8;
    else if (r.bottom > n.bottom - 6) navigation.scrollTop += r.bottom - n.bottom + 8;
  }
  function activate(id) {
    if (id === activeId) return;
    topicMap.get(activeId)?.classList.remove("is-current");
    links.get(activeId)?.removeAttribute("aria-current");
    links.get(activeId)?.closest(".topic-nav-row")?.classList.remove("is-active");
    activeId = id;
    topicMap.get(id)?.classList.add("is-current");
    const link = links.get(id);
    link?.setAttribute("aria-current", "location");
    link?.closest(".topic-nav-row")?.classList.add("is-active");
    revealActive();
  }
  function updateActive() {
    pending = false;
    if (scrollTarget) { if (Math.abs(window.scrollY - desiredY(scrollTarget)) <= 2) { cancelJump(); } else { return; } }
    const line = offset() + 3;
    let current = articles[0]?.id;
    for (const a of articles) { if (a.getBoundingClientRect().top <= line) current = a.id; else break; }
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8) current = articles[articles.length - 1]?.id;
    if (current) activate(current);
  }
  function schedule() { if (!pending) { pending = true; requestAnimationFrame(updateActive); } }
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const dest = document.getElementById(a.hash.slice(1));
    if (!dest) return;
    e.preventDefault();
    if (mobile.matches && sidebar.classList.contains("menu-open")) setMenu(false);
    cancelJump();
    if (location.hash !== a.hash) history.pushState(null, "", a.hash);
    dest.tabIndex = -1;
    dest.focus({preventScroll:true});
    if(a.dataset.topicLink) activate(a.dataset.topicLink);
    else { const next = articles.find(article => article.getBoundingClientRect().top >= dest.getBoundingClientRect().top - 1); if(next) activate(next.id); }
    scrollTarget = dest;
    window.scrollTo({top:desiredY(dest),behavior:reduced.matches?"instant":"smooth"});
    settleTimer = setTimeout(finishJump,1500);
    schedule();
  });
  addEventListener("scrollend", () => { if(scrollTarget && Math.abs(window.scrollY-desiredY(scrollTarget))<=3) finishJump(); });
  setMenu(false);
  addEventListener("scroll", schedule, {passive:true});
  addEventListener("resize", schedule, {passive:true});
  addEventListener("hashchange", () => { cancelJump(); schedule(); });
  addEventListener("load", schedule);
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(schedule).observe(document.getElementById("main"));
  schedule();
})();
