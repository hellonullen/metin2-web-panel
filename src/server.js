const path = require("path");
const express = require("express");
const config = require("../config");
const { createRuntimeContext, integrityMiddleware, escapeHtml } = require("./core/shardstats");
const { createDataService } = require("./core/db");
const { renderPage } = require("./core/layout");

const ssCtx = createRuntimeContext(config);
const db = createDataService(config, ssCtx);

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));
app.use(integrityMiddleware(ssCtx));

app.get("/", async (req, res) => {
  const [status, news, bosses] = await Promise.all([
    db.getServerStatus(),
    db.getNews(),
    db.getBossKills(),
  ]);

  const newsHtml = news
    .map(
      (n) => `
      <article class="m2-news-item">
        <div class="m2-news-item__meta">
          <span class="m2-chip m2-chip--fire">${escapeHtml(n.tag)}</span>
          <span class="m2-muted">${escapeHtml(n.date)}</span>
        </div>
        <h3>${escapeHtml(n.title)}</h3>
        <p>${escapeHtml(n.summary)}</p>
      </article>
    `
    )
    .join("");

  const bossHtml = bosses
    .map(
      (b) => `
      <div class="boss-row">
        <div class="boss-row__left">
          <span class="boss-dot boss-dot--${escapeHtml(b.tier)}"></span>
          <strong>${escapeHtml(b.boss)}</strong>
        </div>
        <div class="boss-row__right">
          <span class="emp-pill emp-pill--${escapeHtml(b.empire.toLowerCase())}">${escapeHtml(b.empire)}</span>
          <strong class="text-fire">${escapeHtml(b.killer)}</strong>
          <small>${escapeHtml(b.time)}</small>
        </div>
      </div>
    `
    )
    .join("");

  const content = `
    <section class="m2-box">
      <div class="m2-box__head">
        <span>Duyurular &amp; Haberler</span>
        ${config.demoMode ? '<span class="m2-chip">DEMO MODU</span>' : ""}
      </div>
      <div class="m2-box__body m2-news-list">${newsHtml}</div>
    </section>

    <section class="m2-box">
      <div class="m2-box__head">
        <span>Son Boss Öldürmeleri</span>
        <span class="m2-chip m2-chip--fire">CANLI</span>
      </div>
      <div class="m2-box__body boss-list">${bossHtml}</div>
    </section>
  `;

  res.send(renderPage({ config, ssCtx, status, activeNav: "home", title: "Anasayfa", content }));
});

app.get("/rankings", async (req, res) => {
  const [status, rankings] = await Promise.all([db.getServerStatus(), db.getRankings()]);

  const playerRows = rankings.players
    .map(
      (p) => `
      <tr>
        <td class="col-rank">#${escapeHtml(p.rank)}</td>
        <td><strong>${escapeHtml(p.name)}</strong></td>
        <td><span class="emp-pill emp-pill--${escapeHtml(p.empire.toLowerCase())}">${escapeHtml(p.empire)}</span></td>
        <td class="text-fire">${escapeHtml(p.level)}</td>
        <td>${escapeHtml(p.guild)}</td>
        <td>${escapeHtml(p.playtime)}</td>
      </tr>
    `
    )
    .join("");

  const guildRows = rankings.guilds
    .map(
      (g) => `
      <tr>
        <td class="col-rank">#${escapeHtml(g.rank)}</td>
        <td><strong>${escapeHtml(g.name)}</strong></td>
        <td><span class="emp-pill emp-pill--${escapeHtml(g.empire.toLowerCase())}">${escapeHtml(g.empire)}</span></td>
        <td>Lv. ${escapeHtml(g.level)}</td>
        <td>${escapeHtml(g.wins)}</td>
        <td class="text-fire">${escapeHtml(g.points)}</td>
      </tr>
    `
    )
    .join("");

  const content = `
    <section class="m2-box">
      <div class="m2-box__head">
        <span>Sıralama</span>
        <div class="tab-group" data-tabs="rankings">
          <button type="button" class="tab-btn is-active" data-tab-target="players">Oyuncular</button>
          <button type="button" class="tab-btn" data-tab-target="guilds">Loncalar</button>
        </div>
      </div>
      <div class="m2-box__body">
        <div class="tab-pane is-active" data-tab-pane="players">
          <table class="m2-table">
            <thead><tr><th>#</th><th>Karakter</th><th>Krallık</th><th>Lv</th><th>Lonca</th><th>Süre</th></tr></thead>
            <tbody>${playerRows}</tbody>
          </table>
        </div>
        <div class="tab-pane" data-tab-pane="guilds">
          <table class="m2-table">
            <thead><tr><th>#</th><th>Lonca</th><th>Krallık</th><th>Lv</th><th>Galibiyet</th><th>Puan</th></tr></thead>
            <tbody>${guildRows}</tbody>
          </table>
        </div>
      </div>
    </section>
  `;

  res.send(renderPage({ config, ssCtx, status, activeNav: "rankings", title: "Sıralama", content }));
});

function renderRegisterForm(feedback = null) {
  const alertHtml = feedback
    ? `<div class="m2-alert ${feedback.ok ? "m2-alert--ok" : "m2-alert--err"}">${escapeHtml(feedback.message)}</div>`
    : "";

  return `
    <section class="m2-box">
      <div class="m2-box__head"><span>Hesap Oluştur</span></div>
      <div class="m2-box__body">
        ${alertHtml}
        <form method="POST" action="/register" class="m2-form">
          <label class="m2-field">
            <span>Kullanıcı Adı</span>
            <input type="text" name="username" required minlength="4" maxlength="16" placeholder="örn. KralSura" />
          </label>
          <label class="m2-field">
            <span>E-Posta</span>
            <input type="email" name="email" required placeholder="you@example.com" />
          </label>
          <label class="m2-field">
            <span>Şifre</span>
            <input type="password" name="password" required minlength="6" placeholder="En az 6 karakter" />
          </label>
          <label class="m2-field">
            <span>Karakter Silme Kodu (7 Hane)</span>
            <input type="text" name="deleteCode" maxlength="7" value="1234567" />
          </label>
          <button type="submit" class="m2-btn m2-btn--crimson">Kayıt Ol</button>
        </form>
      </div>
    </section>
  `;
}

app.get("/register", async (req, res) => {
  const status = await db.getServerStatus();
  res.send(renderPage({ config, ssCtx, status, activeNav: "register", title: "Kayıt Ol", content: renderRegisterForm() }));
});

app.post("/register", async (req, res) => {
  const status = await db.getServerStatus();
  const result = await db.registerAccount(req.body);
  res.send(renderPage({ config, ssCtx, status, activeNav: "register", title: "Kayıt Ol", content: renderRegisterForm(result) }));
});

app.get("/download", async (req, res) => {
  const status = await db.getServerStatus();
  const linksHtml = config.server.downloadLinks
    .map(
      (d) => `
      <div class="dl-row">
        <div>
          <strong>${escapeHtml(d.label)}</strong>
          <small>${escapeHtml(d.mirror)} • ${escapeHtml(d.size)}</small>
        </div>
        <a href="${escapeHtml(d.url)}" class="m2-btn m2-btn--crimson">İndir</a>
      </div>
    `
    )
    .join("");

  const content = `
    <section class="m2-box">
      <div class="m2-box__head"><span>Oyunu İndir</span></div>
      <div class="m2-box__body dl-list">${linksHtml}</div>
    </section>
  `;

  res.send(renderPage({ config, ssCtx, status, activeNav: "download", title: "İndir", content }));
});

// ShardStats Vote Webhook — grants Dragon Coins (EP) automatically
app.post("/webhook/shardstats", async (req, res) => {
  const secret = req.headers["x-shardstats-secret"] || req.body?.secret;
  if (secret !== config.shardstats.webhookSecret) {
    return res.status(401).json({ ok: false, error: "Invalid webhook secret" });
  }
  const playerName = String(req.body?.playerName || req.body?.username || "").trim();
  if (!playerName) {
    return res.status(400).json({ ok: false, error: "Missing playerName" });
  }
  try {
    const granted = await db.grantVoteEp(playerName, ssCtx.voteRewardEp);
    return res.json({ ok: true, ...granted });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

app.listen(config.port, () => {
  console.log(`[${config.server.name}] Metin2 Panel running at http://localhost:${config.port}`);
  console.log(`[ShardStats] Vote URL: ${ssCtx.voteUrl}`);
});
