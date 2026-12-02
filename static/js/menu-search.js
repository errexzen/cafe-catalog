const menu = document.querySelector("[data-menu-browser]");
const toggle = menu.querySelector("[data-search-toggle]");
const form = menu.querySelector("form");
const input = form.elements.q;
const clear = form.querySelector("[data-search-clear]");
const results = menu.querySelector("[data-search-results]");
const categories = menu.querySelector("[data-category-results]");
let timer;
let activeRequest;

function setOpen(open) {
  form.hidden = !open;
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "بستن جست‌وجو" : "جست‌وجوی محصولات");
  toggle.querySelector("[data-icon-open]").hidden = !open;
  toggle.querySelector("[data-icon-closed]").hidden = open;
}

function status(message) {
  const paragraph = document.createElement("p");
  paragraph.className = "search-status";
  paragraph.textContent = message;
  results.replaceChildren(paragraph);
}

function updateQuery(delay = 220) {
  clearTimeout(timer);
  activeRequest?.abort();
  const url = new URL(form.action);
  const query = input.value.trim();
  if (query) url.searchParams.set("q", query);
  history.replaceState(null, "", url);
  clear.hidden = !input.value;
  categories.hidden = Boolean(query);
  results.hidden = !query;
  if (!query) {
    results.replaceChildren();
    return;
  }

  status("در حال جست‌وجو…");
  const request = new AbortController();
  activeRequest = request;
  url.searchParams.set("fragment", "search");
  timer = setTimeout(async () => {
    try {
      const response = await fetch(url, {
        cache: "no-store",
        signal: request.signal,
      });
      if (!response.ok) throw new Error("Search is unavailable");
      const content = await response.text();
      if (!request.signal.aborted) {
        // The markup comes from an autoescaped Django partial on this origin.
        results.innerHTML = content;
      }
    } catch {
      if (request.signal.aborted) return;
      status("در حال حاضر جست‌وجو در دسترس نیست.");
      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "button button-secondary";
      retry.textContent = "تلاش دوباره";
      retry.addEventListener("click", () => {
        input.focus();
        updateQuery(0);
      });
      results.append(retry);
    }
  }, delay);
}

function closeSearch() {
  setOpen(false);
  input.value = "";
  updateQuery();
  toggle.focus();
}

toggle.setAttribute("role", "button");
toggle.addEventListener("keydown", (event) => {
  if (event.key === " ") {
    event.preventDefault();
    toggle.click();
  }
});
toggle.addEventListener("click", (event) => {
  event.preventDefault();
  if (form.hidden) {
    setOpen(true);
    input.focus();
  } else closeSearch();
});
menu.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !form.hidden) {
    event.preventDefault();
    closeSearch();
  }
});
input.addEventListener("input", () => updateQuery());
clear.addEventListener("click", () => {
  input.value = "";
  updateQuery();
  input.focus();
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  updateQuery(0);
});
