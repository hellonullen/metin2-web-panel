const {
  escapeHtml,
  renderVoteSidebarWidget,
  renderFooterAttribution,
  verifyRenderedHtml,
} = require("./shardstats");

function renderPage({ config, ssCtx, status, activeNav, title, content }) {
  const navItems = [
    { id: "home", href: "/", label: "Anasayfa" },
    { id: "rankings", href: "/rankings", label: "Sıralama" },
    { id: "register", href: "/register", label: "Kayıt Ol" },
    { id: "download", href: "/download", label: "İndir" },
  ];

  const navHtml = navItems
    .map(
      (item) =>
        `<a href="${item.href}" class="m2-nav__link ${activeNav === item.id ? "is-active" : ""}">${item.label}</a>`
    )
    .join("");

  const chHtml = status.channels
    .map(
      (c) => `
      <div class="ch-pill">
        <span>${escapeHtml(c.name)}</span>
        <strong class="${c.online ? "is-on" : "is-off"}">${escapeHtml(c.load)}</strong>
      </div>
    `
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} — ${escapeHtml(config.server.name)}</title>
  <link rel="stylesheet" href="/css/style.css" />
</head>
<body data-ss-sig="${escapeHtml(ssCtx.signature)}">
  <div class="m2-topbar">
    <div class="container m2-topbar__inner">
      <div class="m2-topbar__stats">
        <span>Online: <strong class="text-fire">${status.onlineTotal}</strong></span>
        <span>24h Active: <strong>${status.online24h}</strong></span>
        <span>Server Time: <strong id="server-clock">--:--:--</strong></span>
      </div>
      <div class="m2-topbar__links">
        <a href="${escapeHtml(config.server.discordUrl)}" target="_blank" rel="noopener">Discord</a>
        <a href="/register" class="text-fire">Hemen Başla →</a>
      </div>
    </div>
  </div>

  <header class="m2-hero">
    <div class="container m2-hero__inner">
      <img src="/images/logo.jpg" alt="${escapeHtml(config.server.name)}" class="m2-emblem" />
      <h1>${escapeHtml(config.server.name)}</h1>
      <p>${escapeHtml(config.server.tagline)}</p>
      <nav class="m2-nav">${navHtml}</nav>
    </div>
  </header>

  <main class="container m2-layout" id="panel-root">
    <aside class="m2-sidebar">
      <section class="m2-box">
        <div class="m2-box__head">
          <span>Sunucu Kanalları</span>
          <span class="m2-chip m2-chip--ok">ONLINE</span>
        </div>
        <div class="m2-box__body">
          <div class="ch-grid">${chHtml}</div>
          <div class="m2-rates">
            <div><span>Tip</span><strong>${escapeHtml(config.server.type)}</strong></div>
            <div><span>EXP</span><strong>${escapeHtml(config.server.expRate)}</strong></div>
            <div><span>Yang</span><strong>${escapeHtml(config.server.yangRate)}</strong></div>
            <div><span>Drop</span><strong>${escapeHtml(config.server.dropRate)}</strong></div>
          </div>
        </div>
      </section>

      <section class="m2-box">
        <div class="m2-box__head">
          <span>İmparatorluk Dengesi</span>
        </div>
        <div class="m2-box__body empire-bars">
          <div class="emp-row">
            <span class="emp-tag emp-tag--shinsoo">Shinsoo</span>
            <div class="emp-bar"><div style="width:${status.empires.shinsoo}%" class="emp-fill--shinsoo"></div></div>
            <strong>${status.empires.shinsoo}%</strong>
          </div>
          <div class="emp-row">
            <span class="emp-tag emp-tag--chunjo">Chunjo</span>
            <div class="emp-bar"><div style="width:${status.empires.chunjo}%" class="emp-fill--chunjo"></div></div>
            <strong>${status.empires.chunjo}%</strong>
          </div>
          <div class="emp-row">
            <span class="emp-tag emp-tag--jinno">Jinno</span>
            <div class="emp-bar"><div style="width:${status.empires.jinno}%" class="emp-fill--jinno"></div></div>
            <strong>${status.empires.jinno}%</strong>
          </div>
        </div>
      </section>

      ${renderVoteSidebarWidget(ssCtx, config.server.name)}
    </aside>

    <div class="m2-main">
      ${content}
    </div>
  </main>

  ${renderFooterAttribution(ssCtx, config.server.name)}

  <script src="/js/panel.js" defer></script>
</body>
</html>`;

  return verifyRenderedHtml(html, ssCtx);
}

module.exports = { renderPage };
