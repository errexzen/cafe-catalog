function showImageFallback(image) {
  const fallback = image.nextElementSibling;
  if (!fallback?.classList.contains("catalog-image-placeholder")) return;
  image.hidden = true;
  fallback.hidden = false;
}

document.addEventListener("error", (event) => {
  if (event.target.matches?.("img[data-catalog-image]")) showImageFallback(event.target);
}, true);

for (const image of document.querySelectorAll("img[data-catalog-image]")) {
  if (image.complete && !image.naturalWidth) showImageFallback(image);
}

for (const navigation of document.querySelectorAll("[data-navigation]")) {
  const button = navigation.querySelector("[data-navigation-button]");
  const panel = navigation.querySelector("nav");

  function setOpen(open) {
    panel.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "بستن منوی سایت" : "باز کردن منوی سایت");
    button.querySelector("[data-icon-open]").hidden = !open;
    button.querySelector("[data-icon-closed]").hidden = open;
  }

  button.addEventListener("click", () => setOpen(panel.hidden));
  navigation.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      event.preventDefault();
      setOpen(false);
      button.focus();
    }
  });
  panel.addEventListener("click", (event) => {
    if (event.target.closest('a[aria-current="page"]')) {
      setOpen(false);
      button.focus();
    }
  });
}
