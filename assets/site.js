"use strict";

const search = document.querySelector("#task-search");

if (search) {
  const input = search.querySelector('input[type="search"]');
  const cards = [...document.querySelectorAll("[data-skill-entry]")];
  const count = document.querySelector("[data-result-count]");
  const empty = document.querySelector("[data-empty-results]");
  const sceneButtons = [...document.querySelectorAll("[data-scene-filter]")];
  const catalog = document.querySelector("#catalog");
  let scene = "";
  const normalized = value => value.normalize("NFKC").toLowerCase().trim();

  function updateResults() {
    const terms = normalized(input.value).split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const card of cards) {
      const haystack = normalized([card.textContent, card.dataset.keywords, card.dataset.scene].join(" "));
      const show = (!scene || card.dataset.scene === scene) && terms.every(term => haystack.includes(term));
      card.hidden = !show;
      if (show) visible += 1;
    }
    count.textContent = visible + " 项能力";
    empty.hidden = visible !== 0;
  }

  function jumpToCatalog() {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    catalog.scrollIntoView({ behavior: motion ? "instant" : "smooth", block: "start" });
    document.querySelector("#catalog-heading").focus({ preventScroll: true });
  }

  input.addEventListener("input", updateResults);
  search.addEventListener("submit", event => {
    event.preventDefault();
    updateResults();
    jumpToCatalog();
  });
  for (const button of document.querySelectorAll("[data-quick-query]")) {
    button.addEventListener("click", () => {
      input.value = button.dataset.quickQuery;
      updateResults();
      input.focus({ preventScroll: true });
    });
  }
  function selectScene(nextScene) {
    scene = nextScene;
    for (const button of sceneButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.sceneFilter === scene));
    }
    updateResults();
  }
  for (const button of sceneButtons) {
    button.addEventListener("click", () => selectScene(button.dataset.sceneFilter));
  }
  document.querySelector("[data-clear-search]").addEventListener("click", () => {
    input.value = "";
    selectScene("");
    input.focus();
  });
  window.addEventListener("pageshow", updateResults);
  updateResults();
}

for (const button of document.querySelectorAll("[data-copy-source]")) {
  const source = document.getElementById(button.dataset.copySource);
  const status = document.getElementById(button.dataset.copyFeedback);
  button.addEventListener("click", async () => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(source.textContent.trim());
        status.textContent = "已复制";
        return;
      } catch {
        // Select the source for keyboard copy when clipboard access is unavailable.
      }
    }
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(source);
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = "已选中，请手动复制";
  });
}

for (const card of document.querySelectorAll(".install-card")) {
  const tabs = Array.from(card.querySelectorAll('[role="tab"]'));
  const status = card.querySelector("#install-copy-status");

  function selectTab(selected,focus = false) {
    for (const tab of tabs) {
      const active = tab === selected;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
    }
    status.textContent = "";
    if (focus) selected.focus();
  }

  for (const [index,tab] of tabs.entries()) {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown",event => {
      const next = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      selectTab(tabs[next],true);
    });
  }
}

const packageLink = document.querySelector(".install-footer a[download]");
if (packageLink) {
  for (const node of document.querySelectorAll("[id^=install-copy-]:not([role=status])")) {
    node.textContent = node.textContent.replace(/https:\/\/static-preview\.invalid\/downloads\/[a-z0-9-]+\.zip/g, packageLink.href);
  }
}
