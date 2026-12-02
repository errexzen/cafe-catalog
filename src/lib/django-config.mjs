function readBase(value, variable) {
  if (!value) return null;
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${variable} must be an absolute URL.`);
  }

  if (
    (url.protocol !== "https:" && !isLoopbackHttp(url)) ||
    url.username || url.password || url.search || url.hash ||
    !/^[a-zA-Z0-9.-]+$/.test(url.hostname) ||
    !url.pathname.endsWith("/") || url.pathname === "/" ||
    /[^a-zA-Z0-9_/-]/.test(url.pathname)
  ) {
    throw new Error(`${variable} must use a trusted origin and explicit path prefix.`);
  }
  return url;
}

export function isLoopbackHttp(url) {
  return url.protocol === "http:" &&
    (url.hostname === "127.0.0.1" || url.hostname === "localhost");
}

export function djangoApiBase() {
  return readBase(process.env.DJANGO_API_BASE_URL, "DJANGO_API_BASE_URL");
}

export function djangoMediaBase() {
  const variable = "DJANGO_MEDIA_BASE_URL";
  const url = readBase(process.env.DJANGO_MEDIA_BASE_URL, variable);
  if (url && isLoopbackHttp(url) && url.pathname !== "/media/") {
    throw new Error(`${variable} must use /media/ for local Django development.`);
  }
  return url;
}
