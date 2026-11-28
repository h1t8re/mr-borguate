(() => {
  "use strict";

  /* ---- Cosmic starfield ---- */

  const canvas = document.getElementById("cosmos");
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let stars = [];
  let width = 0;
  let height = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
  }

  function seed() {
    const count = Math.min(260, Math.floor((width * height) / 6500));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.4 + 0.3,
      vx: (Math.random() - 0.5) * 0.06,
      vy: (Math.random() - 0.5) * 0.06,
      tw: Math.random() * Math.PI * 2,
      ts: Math.random() * 0.02 + 0.004
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (const s of stars) {
      s.x += s.vx;
      s.y += s.vy;
      s.tw += s.ts;
      if (s.x < 0) s.x = width;
      if (s.x > width) s.x = 0;
      if (s.y < 0) s.y = height;
      if (s.y > height) s.y = 0;
      const alpha = 0.35 + Math.sin(s.tw) * 0.3;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(232, 210, 150, ${alpha.toFixed(3)})`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  resize();
  if (reduceMotion) {
    for (const s of stars) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(232, 210, 150, 0.5)";
      ctx.fill();
    }
  } else {
    draw();
  }

  /* ---- Summon repositories from the two forges ---- */

  const USER = "h1t8re";
  const MAX_REPOS = 8;

  function setList(id, nodes) {
    document.getElementById(id).replaceChildren(...nodes);
  }

  function repoCard({ name, html_url, description, stars, language, updated }) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.className = "repo";
    a.href = html_url;
    a.target = "_blank";
    a.rel = "noopener";

    const title = document.createElement("div");
    title.className = "repo-name";
    title.textContent = name;
    a.appendChild(title);

    if (description) {
      const desc = document.createElement("div");
      desc.className = "repo-desc";
      desc.textContent = description;
      a.appendChild(desc);
    }

    const meta = document.createElement("div");
    meta.className = "repo-meta";
    const bits = [];
    if (language) bits.push(language);
    if (Number.isFinite(stars)) bits.push(`★ ${stars}`);
    if (updated) bits.push(`updated ${updated}`);
    meta.textContent = bits.join("  ·  ");
    a.appendChild(meta);

    li.appendChild(a);
    return li;
  }

  function loadingItem(text) {
    const li = document.createElement("li");
    li.className = "loading";
    li.textContent = text;
    return li;
  }

  function errorItem(forgeName, profileUrl) {
    const li = document.createElement("li");
    li.className = "error";
    const a = document.createElement("a");
    a.href = profileUrl;
    a.target = "_blank";
    a.rel = "noopener";
    a.style.color = "var(--gold)";
    a.textContent = `The forge is silent — visit ${forgeName} directly`;
    li.appendChild(a);
    return li;
  }

  function escDate(iso) {
    if (!iso) return null;
    const d = new Date(iso);
    return isNaN(d) ? null : d.toISOString().slice(0, 10);
  }

  async function fetchJson(url) {
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  async function loadGitHub() {
    const id = "github-repos";
    try {
      const repos = await fetchJson(
        `https://api.github.com/users/${USER}/repos?sort=updated&per_page=${MAX_REPOS}`
      );
      if (!Array.isArray(repos)) throw new Error("unexpected payload");
      setList(
        id,
        repos.map((r) =>
          repoCard({
            name: r.name,
            html_url: r.html_url,
            description: r.description,
            stars: r.stargazers_count,
            language: r.language,
            updated: escDate(r.pushed_at || r.updated_at)
          })
        )
      );
    } catch {
      setList(id, [errorItem("GitHub", `https://www.github.com/${USER}`)]);
    }
  }

  async function loadCodeberg() {
    const id = "codeberg-repos";
    try {
      const repos = await fetchJson(
        `https://codeberg.org/api/v1/users/${USER}/repos?limit=${MAX_REPOS}`
      );
      if (!Array.isArray(repos)) throw new Error("unexpected payload");
      setList(
        id,
        repos.map((r) =>
          repoCard({
            name: r.name,
            html_url: r.html_url,
            description: r.description,
            stars: r.stars_count,
            language: (r.primary_language && r.primary_language.language) || null,
            updated: escDate(r.updated_at)
          })
        )
      );
    } catch {
      setList(id, [errorItem("Codeberg", `https://www.codeberg.org/${USER}`)]);
    }
  }

  setList("github-repos", [loadingItem("Invoking the GitHub forge…")]);
  setList("codeberg-repos", [loadingItem("Invoking the Codeberg forge…")]);
  loadGitHub();
  loadCodeberg();
})();
