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

const compact = matchMedia("(max-width: 760px)");
const navigation = document.querySelector("#navigation");
function adaptNavigation() { navigation.open = !compact.matches; }
compact.addEventListener("change", adaptNavigation);
adaptNavigation();
for (const link of navigation.querySelectorAll('a[href^="#"]')) {
  link.addEventListener("click", () => {
    if (compact.matches) navigation.open = false;
    const destination = document.getElementById(link.hash.slice(1));
    if (destination) {
      destination.tabIndex = -1;
      requestAnimationFrame(() => destination.focus({ preventScroll: true }));
    }
  });
}

const comparisonTable = document.querySelector(".table-scroll");
const compareSize = () => {
  if (comparisonTable.scrollWidth > comparisonTable.clientWidth) comparisonTable.tabIndex = 0;
  else comparisonTable.removeAttribute("tabindex");
};
new ResizeObserver(compareSize).observe(comparisonTable);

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
