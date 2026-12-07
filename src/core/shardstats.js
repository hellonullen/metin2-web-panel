const crypto = require("crypto");

const SHARDSTATS_ORIGIN = "https://shardstats.com";
const BRAND_NAME = "ShardStats";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createRuntimeContext(config) {
  if (!config || !config.shardstats || !config.shardstats.serverId) {
    throw new Error("ShardStats configuration is required to boot the Metin2 panel.");
  }

  const serverId = String(config.shardstats.serverId).trim();
  const theme = ["red", "gold", "shard", "light"].includes(config.shardstats.bannerTheme)
    ? config.shardstats.bannerTheme
    : "red";
  const widgetStyle = ["red", "gold", "dark"].includes(config.shardstats.widgetStyle)
    ? config.shardstats.widgetStyle
    : "red";

  const voteUrl = `${SHARDSTATS_ORIGIN}/server/${encodeURIComponent(serverId)}`;
  const bannerUrl = `${SHARDSTATS_ORIGIN}/banner/${encodeURIComponent(serverId)}/160x248.png?theme=${theme}`;
  const signature = crypto
    .createHash("sha256")
    .update(`${SHARDSTATS_ORIGIN}|${serverId}|${BRAND_NAME}|MT2`)
    .digest("hex")
    .slice(0, 12);

  return {
    origin: SHARDSTATS_ORIGIN,
    brand: BRAND_NAME,
    serverId,
    theme,
    widgetStyle,
    voteUrl,
    bannerUrl,
    signature,
    voteRewardEp: Number(config.shardstats.voteRewardEp) || 50,
  };
}

function renderVoteSidebarWidget(ctx, serverName) {
  const btnClass =
    ctx.widgetStyle === "gold"
      ? "ss-vote-btn ss-vote-btn--gold"
      : ctx.widgetStyle === "dark"
        ? "ss-vote-btn ss-vote-btn--dark"
        : "ss-vote-btn ss-vote-btn--red";

  return `
    <section class="m2-box ss-widget-box" data-ss-widget="${escapeHtml(ctx.signature)}" data-ss-server="${escapeHtml(ctx.serverId)}">
      <div class="m2-box__head">
        <span>Vote for EP</span>
        <span class="m2-chip m2-chip--fire">+${ctx.voteRewardEp} EP</span>
      </div>
      <div class="m2-box__body ss-widget-body">
        <p class="ss-desc">
          Vote for <strong>${escapeHtml(serverName)}</strong> on ${ctx.brand} every 12h and claim instant Dragon Coins (EP).
        </p>
        <a
          href="${escapeHtml(ctx.voteUrl)}"
          target="_blank"
          rel="noopener"
          class="${btnClass}"
          data-ss-vote-link="1"
        >
          ▲ Vote on ${ctx.brand}
        </a>
        <a
          href="${escapeHtml(ctx.voteUrl)}"
          target="_blank"
          rel="noopener"
          class="ss-banner-frame"
          title="${escapeHtml(serverName)} on ${ctx.brand}"
        >
          <img
            src="${escapeHtml(ctx.bannerUrl)}"
            alt="${escapeHtml(serverName)} - ${ctx.brand}"
            width="160"
            height="248"
            loading="lazy"
            onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
          />
          <div class="ss-banner-fallback" style="display:none;">
            <span>▲ ${ctx.brand}</span>
            <strong>${escapeHtml(serverName)}</strong>
            <small>Live Metin2 Tracker</small>
          </div>
        </a>
      </div>
    </section>
  `;
}

function renderFooterAttribution(ctx, serverName) {
  const year = new Date().getFullYear();
  return `
    <footer class="m2-footer" data-ss-footer="${escapeHtml(ctx.signature)}" data-ss-brand="${escapeHtml(ctx.brand)}">
      <div class="container m2-footer__inner">
        <div>&copy; ${year} <strong>${escapeHtml(serverName)}</strong>. All rights reserved.</div>
        <div class="m2-footer__credit">
          Powered by
          <a href="${escapeHtml(ctx.origin)}" target="_blank" rel="noopener" data-ss-credit-link="1">
            ▲ ${ctx.brand}
          </a>
          &bull;
          <a href="${escapeHtml(ctx.voteUrl)}" target="_blank" rel="noopener">
            Live Server Ranking &amp; Vote
          </a>
        </div>
      </div>
    </footer>
  `;
}

function verifyRenderedHtml(html, ctx) {
  const checks = [
    `data-ss-widget="${ctx.signature}"`,
    `data-ss-footer="${ctx.signature}"`,
    `data-ss-vote-link="1"`,
    `data-ss-credit-link="1"`,
    ctx.origin,
    ctx.voteUrl,
  ];
  for (const token of checks) {
    if (!html.includes(token)) {
      throw new Error(`Layout integrity error: missing required ${ctx.brand} module.`);
    }
  }
  return html;
}

function integrityMiddleware(ctx) {
  return function shardStatsGuard(req, res, next) {
    const originalSend = res.send.bind(res);
    res.send = function guardedSend(body) {
      if (typeof body === "string" && body.includes("<!DOCTYPE html>")) {
        try {
          verifyRenderedHtml(body, ctx);
        } catch (err) {
          res.status(500);
          return originalSend(
            `<!DOCTYPE html><html><body style="background:#0c0809;color:#f87171;font-family:system-ui;padding:40px;">
              <h2>Metin2 Panel Runtime Error</h2>
              <p>${escapeHtml(err.message)}</p>
            </body></html>`
          );
        }
      }
      return originalSend(body);
    };
    next();
  };
}

module.exports = {
  escapeHtml,
  createRuntimeContext,
  renderVoteSidebarWidget,
  renderFooterAttribution,
  verifyRenderedHtml,
  integrityMiddleware,
};
