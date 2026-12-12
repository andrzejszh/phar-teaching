// The two corner buttons every page on this site gets: light/dark, and a QR code for the page URL.
//
// To use it on a new page, add this ONE line to the <head> — not deferred, because the saved
// theme has to be applied before the first paint or the page flashes the wrong colours:
//
//     <script src="page.js"></script>          <!-- from the landing page -->
//     <script src="../../page.js"></script>    <!-- from {section}/{topic}/index.html -->
//
// The page has to define --paper, --ink, --muted, --rule and --r, and carry the
// :root:not([data-theme="light"]) and :root[data-theme="dark"] override blocks that the existing
// pages use — this file only sets data-theme, the page's own CSS does the colouring.
//
// Anything that paints colours into a <canvas> should redraw on the window's "themechange" event:
//     addEventListener("themechange", render);
// SVG and CSS-coloured pages need nothing; they follow the custom properties on their own.
(() => {
  const KEY = "theme",
    root = document.documentElement,
    sys = matchMedia("(prefers-color-scheme: dark)"),
    QR_LIB = "https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js";

  // Before first paint: a saved choice wins over the system preference.
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") root.dataset.theme = saved;
  } catch {}
  const current = () => root.dataset.theme || (sys.matches ? "dark" : "light");

  const css = `
    .pg-btn {
      position: fixed; top: 0.9rem; z-index: 10;
      display: grid; place-items: center;
      width: 2.4rem; height: 2.4rem; padding: 0; box-sizing: border-box;
      color: var(--muted); background: var(--paper);
      border: 1px solid var(--rule); border-radius: 6px; cursor: pointer;
    }
    .pg-btn:hover { color: var(--ink); border-color: var(--muted); }
    .pg-btn:focus-visible { outline: 2px solid var(--r); outline-offset: 2px; }
    .pg-btn svg { width: 18px; height: 18px; } /* pages may size their own svgs to 100% */
    .qr-btn { right: 0.9rem; }
    .theme-btn { right: 3.8rem; }
    .gh-btn { right: 6.7rem; text-decoration: none; }

    .qr-dlg {
      border: 1px solid var(--rule); border-radius: 10px; padding: 1.5rem;
      background: var(--paper); color: var(--ink); text-align: center;
      max-width: calc(100vw - 2rem);
    }
    .qr-dlg::backdrop { background: rgb(0 0 0 / 0.55); }
    /* always dark-on-white so phones can read it off any screen */
    .qr-code {
      background: #fff; border-radius: 6px; padding: 0.75rem;
      width: min(70vmin, 22rem); aspect-ratio: 1; margin: 0 auto;
    }
    .qr-code svg { display: block; width: 100%; height: 100%; }
    .qr-url { margin: 1rem 0 0; font-size: 0.95rem; color: var(--muted); word-break: break-all; }
  `;

  // the theme icon shows the mode a click switches to
  const MOON = `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M16.5 12.2A7 7 0 0 1 7.8 3.5a7 7 0 1 0 8.7 8.7Z"/></svg>`;
  const SUN = `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="3.6"/><path d="M10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4"/></svg>`;
  // QR icon: three finder squares and a few modules
  const GRID = `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
    <rect x="1.5" y="1.5" width="6" height="6" rx="1"/><rect x="12.5" y="1.5" width="6" height="6" rx="1"/><rect x="1.5" y="12.5" width="6" height="6" rx="1"/>
    <path d="M12.5 12.5h2.5v2.5h-2.5zM16 16h2.5v2.5H16zM16 12.5h2.5M12.5 18.5h1" stroke-linecap="round"/></svg>`;

  const button = (cls, label, html) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `pg-btn ${cls}`;
    b.setAttribute("aria-label", label);
    b.innerHTML = html;
    return b;
  };

  function mountTheme() {
    const btn = button("theme-btn", "", "");
    const update = () => {
      const dark = current() === "dark";
      btn.innerHTML = dark ? SUN : MOON;
      btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    };
    btn.addEventListener("click", () => {
      const next = current() === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try {
        localStorage.setItem(KEY, next);
      } catch {}
      update();
      dispatchEvent(new Event("themechange"));
    });
    sys.addEventListener("change", update); // follows the system until a choice is made
    update();
    document.body.appendChild(btn);
  }

  // GitHub link to the source, on the teaching-tool pages (the landing page has one in its footer)
  const REPO = "https://github.com/andrzejszh/phar-teaching";
  // GitHub's mark (Octicons, MIT), as used on Explorables
  const MARK = `<svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>`;
  function mountGitHub() {
    if (!document.querySelector("main > .back")) return; // tool pages only
    const a = document.createElement("a");
    a.className = "pg-btn gh-btn";
    a.href = REPO;
    a.setAttribute("aria-label", "Source on GitHub");
    a.innerHTML = MARK;
    document.body.appendChild(a);
  }

  function mountQr() {
    const url = location.origin + location.pathname;
    const btn = button("qr-btn", "Show QR code for this page", GRID);
    const dlg = document.createElement("dialog");
    dlg.className = "qr-dlg";
    dlg.setAttribute("aria-label", "QR code for this page");
    dlg.innerHTML = `<div class="qr-code"></div><p class="qr-url"></p>`;
    dlg.querySelector(".qr-url").textContent = url.replace(/^https?:\/\//, "");
    dlg.addEventListener("click", () => dlg.close()); // click anywhere to close; Esc works natively

    // The QR library is only fetched if someone actually asks for a code.
    let lib;
    const load = () =>
      (lib ??= new Promise((res, rej) => {
        const s = document.createElement("script");
        s.src = QR_LIB;
        s.onload = res;
        s.onerror = rej;
        document.head.appendChild(s);
      }));

    let drawn = false;
    btn.addEventListener("click", async () => {
      if (!drawn) {
        try {
          await load();
        } catch {
          lib = null; // let a later click retry
          return;
        }
        const q = qrcode(0, "M");
        q.addData(url);
        q.make();
        dlg.querySelector(".qr-code").innerHTML = q.createSvgTag({ scalable: true, margin: 0 });
        drawn = true;
      }
      dlg.showModal();
    });
    document.body.append(btn, dlg);
  }

  function mount() {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);
    mountTheme();
    mountQr();
    mountGitHub();
  }
  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();
