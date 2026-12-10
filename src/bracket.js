(() => {
  const cfg = window.BRACKET_CONFIG;
  const assets = window.BRACKET_ASSETS;
  const fontStack = '"Druk Heavy", Impact, "Arial Narrow Bold", sans-serif';
  const W = 1080, H = 1350;

  const bySeed = {};
  cfg.teams.forEach((t) => { bySeed[t.seed] = t; });
  // Layout order top to bottom: first-round games, each paired with the bye seed it meets.
  const R1 = [[5, 12], [8, 9], [6, 11], [7, 10]];
  const BYE = [4, 1, 3, 2];
  const TOTAL = 11;

  const fresh = () => ({ r1: [null, null, null, null], qf: [null, null, null, null], sf: [null, null], ch: null });
  let p = fresh();

  const qfTeams = (i) => [BYE[i], p.r1[i]];
  const sfTeams = (i) => [p.qf[i * 2], p.qf[i * 2 + 1]];
  const count = () => p.r1.filter(Boolean).length + p.qf.filter(Boolean).length + p.sf.filter(Boolean).length + (p.ch ? 1 : 0);

  const el = {
    bracket: document.getElementById("bracket"),
    progress: document.getElementById("progress"),
    status: document.getElementById("status"),
    canvas: document.getElementById("poster"),
    name: document.getElementById("nameInput"),
    handle: document.getElementById("handleInput"),
    download: document.getElementById("downloadBtn"),
    reset: document.getElementById("resetBtn")
  };
  const ctx = el.canvas.getContext("2d");

  function tile(seed, state, onPick) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "tile";
    if (!seed) { b.className += " empty"; b.disabled = true; b.setAttribute("aria-label", "Empty slot"); return b; }
    const t = bySeed[seed];
    b.className += state === "won" ? " won" : state === "lost" ? " lost" : "";
    b.innerHTML = '<span class="seed">#' + seed + "</span><span>" + t.name + "</span>";
    b.setAttribute("aria-label", t.name + ", seed " + seed + (state === "won" ? ", picked" : ""));
    if (onPick) b.onclick = onPick; else { b.className += " idle"; b.tabIndex = -1; }
    return b;
  }

  function pair(teams, sel, onPick) {
    const d = document.createElement("div");
    d.className = "pair";
    const live = teams[0] && teams[1];
    teams.forEach((s) => {
      const state = sel && s ? (sel === s ? "won" : "lost") : "";
      d.appendChild(tile(s, state, live && s ? () => onPick(s) : null));
    });
    return d;
  }

  function place(node, col, row) { node.style.gridColumn = col; node.style.gridRow = row; el.bracket.appendChild(node); return node; }

  function renderBracket() {
    el.bracket.innerHTML = "";
    for (let i = 0; i < 4; i++) {
      place(pair(R1[i], p.r1[i], (k) => { if (p.r1[i] !== k) { p.r1[i] = k; p.qf[i] = null; p.sf[i >> 1] = null; p.ch = null; } refresh(); }), 1, i + 1);
      place(pair(qfTeams(i), p.qf[i], (k) => { if (p.qf[i] !== k) { p.qf[i] = k; p.sf[i >> 1] = null; p.ch = null; } refresh(); }), 2, i + 1);
    }
    for (let s = 0; s < 2; s++) {
      place(pair(sfTeams(s), p.sf[s], (k) => { if (p.sf[s] !== k) { p.sf[s] = k; p.ch = null; } refresh(); }), 3, s * 2 + 2);
    }
    place(pair(p.sf, p.ch, (k) => { p.ch = k; refresh(); }), 4, "2 / span 2").classList.add("mid");
    const c = document.createElement("div");
    c.className = "mid";
    c.innerHTML = '<div class="label">Champion</div>';
    const ct = tile(p.ch, p.ch ? "won" : "", null);
    ct.classList.add("champ");
    c.appendChild(ct);
    place(c, 5, "2 / span 2");
    el.progress.textContent = count() + " of " + TOTAL + " picks made.";
  }

  // ---------- Poster drawing ----------
  const imageCache = {};
  function loadImage(src) {
    if (!imageCache[src]) {
      imageCache[src] = new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
    }
    return imageCache[src];
  }

  function fitText(text, cx, cy, maxW, maxSize, minSize, fill, align) {
    let size = maxSize;
    ctx.fillStyle = fill;
    ctx.textBaseline = "middle";
    ctx.textAlign = align || "center";
    while (size > minSize) { ctx.font = size + "px " + fontStack; if (ctx.measureText(text).width <= maxW) break; size -= 1; }
    ctx.font = size + "px " + fontStack;
    ctx.fillText(text, cx, cy);
  }

  function bar(x, y, w, h, seed, state) {
    if (!seed) { ctx.setLineDash([8, 6]); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3); ctx.setLineDash([]); return; }
    const t = bySeed[seed];
    const won = state === "won";
    ctx.globalAlpha = state === "lost" ? 0.45 : 1;
    ctx.fillStyle = won ? "#111" : "#f7f1e8";
    ctx.fillRect(x, y, w, h);
    ctx.lineWidth = 4; ctx.strokeStyle = "#111"; ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
    const ink = won ? "#fff" : "#111";
    fitText("#" + seed, x + 12, y + h / 2 + 1, 40, Math.round(h * 0.4), 14, ink, "left");
    fitText(t.name.toUpperCase(), x + 56 + (w - 62) / 2, y + h / 2 + 1, w - 68, Math.round(h * 0.6), 16, ink, "center");
    ctx.globalAlpha = 1;
  }

  async function drawPoster() {
    const bg = await loadImage(assets.background);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(bg, 0, 0, W, H);

    const name = el.name.value.trim();
    const handle = el.handle.value.trim().replace(/^@+/, "");
    if (name) fitText(name.toUpperCase(), W / 2, 205, 760, 110, 40, "#111");
    if (handle) fitText("@" + handle.toUpperCase(), W / 2, 270, 640, 40, 20, "#111");
    fitText(cfg.title, W / 2, name || handle ? 345 : 270, 900, 112, 50, "#111");

    const bw = 176, bh = 52, gx = 25, x0 = 50, top = 425, gh = 118;
    const colX = (c) => x0 + c * (bw + gx);
    const pairAt = (c, y, teams, sel) => teams.forEach((s, j) => bar(colX(c), y + j * (bh + 8), bw, bh, s, sel && s ? (sel === s ? "won" : "lost") : ""));
    for (let i = 0; i < 4; i++) {
      pairAt(0, top + i * gh, R1[i], p.r1[i]);
      pairAt(1, top + i * gh, qfTeams(i), p.qf[i]);
    }
    pairAt(2, top + gh, sfTeams(0), p.sf[0]);
    pairAt(2, top + gh * 2, sfTeams(1), p.sf[1]);
    const midY = top + gh * 2 - 4;
    pairAt(3, midY - bh - 4, p.sf, p.ch);
    fitText("CHAMPION", colX(4) + bw / 2, midY - 52, bw, 26, 14, "#111");
    bar(colX(4), midY - 28, bw, 64, p.ch, p.ch ? "won" : "");

  }

  function refresh() { renderBracket(); drawPoster().catch(() => setStatus("Couldn’t draw the preview.")); }
  function setStatus(m) { el.status.textContent = m; }

  async function download() {
    if (count() < TOTAL) { setStatus("Finish every pick first. " + count() + " of " + TOTAL + " done."); return; }
    await drawPoster();
    el.canvas.toBlob((blob) => {
      if (!blob) { setStatus("Couldn’t create the image. Try again."); return; }
      const slug = (el.handle.value || el.name.value || "picks").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "picks";
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = cfg.downloadPrefix + "-" + slug + ".png";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      setStatus("Downloaded.");
    }, "image/png");
  }

  el.name.addEventListener("input", () => drawPoster());
  el.handle.addEventListener("input", () => drawPoster());
  el.download.addEventListener("click", download);
  el.reset.addEventListener("click", () => { p = fresh(); setStatus(""); refresh(); });

  Promise.all([document.fonts.load('80px "Druk Heavy"'), document.fonts.load('40px "Druk Heavy"')]).catch(() => {}).then(refresh);
})();
