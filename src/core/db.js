const crypto = require("crypto");
const mysql = require("mysql2/promise");

const demoState = {
  onlineTotal: 1248,
  online24h: 3420,
  channels: [
    { name: "CH1", online: true, load: "BUSY" },
    { name: "CH2", online: true, load: "NORM" },
    { name: "CH3", online: true, load: "NORM" },
    { name: "CH4", online: true, load: "NORM" },
  ],
  empires: { shinsoo: 36, chunjo: 28, jinno: 36 },
  registeredUsers: new Set(["admin", "demo"]),
  news: [
    {
      id: 1,
      tag: "AÇILIŞ",
      title: "1–105 Oldschool Emek Sezonu Başladı!",
      date: "Today",
      summary: "ShardStats MT2 kapılarını açtı. Dengeli drop oranları, aktif OX & Lonca Turnuvası ve ShardStats Vote-for-EP sistemi aktif.",
    },
    {
      id: 2,
      tag: "ETKİNLİK",
      title: "Hafta Sonu Ayışığı Define Sandığı & OX Yarışması",
      date: "2 days ago",
      summary: "Cumartesi 21:00'da Ayışığı etkinliği, Pazar 20:00'da büyük ödüllü OX Yarışması başlıyor.",
    },
    {
      id: 3,
      tag: "VOTE",
      title: "ShardStats'ta Oy Ver, Anında +50 EP Kazan",
      date: "4 days ago",
      summary: "Sol menüdeki ShardStats Vote butonundan 12 saatte bir oy vererek hesabına otomatik Ejderha Parası (EP) kazan.",
    },
  ],
  bossKills: [
    { boss: "Beran-Setaou", killer: "KralSura", empire: "Jinno", time: "9m ago", tier: "legend" },
    { boss: "Razador", killer: "AlevKilic", empire: "Shinsoo", time: "27m ago", tier: "epic" },
    { boss: "Nemere", killer: "BuzSaman", empire: "Chunjo", time: "52m ago", tier: "epic" },
    { boss: "Azrail", killer: "KaraNinja", empire: "Jinno", time: "1h ago", tier: "rare" },
    { boss: "Meley", killer: "KizilEjder", empire: "Shinsoo", time: "2h ago", tier: "legend" },
  ],
  topPlayers: [
    { rank: 1, name: "KralSura", level: 105, empire: "Jinno", guild: "Ottoman", playtime: "412h" },
    { rank: 2, name: "AlevKilic", level: 105, empire: "Shinsoo", guild: "KizilElma", playtime: "398h" },
    { rank: 3, name: "BuzSaman", level: 104, empire: "Chunjo", guild: "AltinOrdu", playtime: "375h" },
    { rank: 4, name: "KaraNinja", level: 103, empire: "Jinno", guild: "Ottoman", playtime: "340h" },
    { rank: 5, name: "DemirSavasci", level: 102, empire: "Shinsoo", guild: "KizilElma", playtime: "318h" },
    { rank: 6, name: "GokBoru", level: 101, empire: "Chunjo", guild: "AltinOrdu", playtime: "294h" },
  ],
  topGuilds: [
    { rank: 1, name: "Ottoman", level: 20, empire: "Jinno", wins: 42, points: 18400 },
    { rank: 2, name: "KizilElma", level: 20, empire: "Shinsoo", wins: 39, points: 17250 },
    { rank: 3, name: "AltinOrdu", level: 19, empire: "Chunjo", wins: 31, points: 15100 },
    { rank: 4, name: "AnkaKusu", level: 18, empire: "Shinsoo", wins: 25, points: 12900 },
  ],
};

let pool = null;
function getPool(config) {
  if (!pool) {
    pool = mysql.createPool({
      host: config.db.host,
      port: config.db.port,
      user: config.db.user,
      password: config.db.password,
      waitForConnections: true,
      connectionLimit: 5,
    });
  }
  return pool;
}

function mysqlOldPasswordHash(password) {
  const stage1 = crypto.createHash("sha1").update(password).digest();
  const stage2 = crypto.createHash("sha1").update(stage1).digest("hex").toUpperCase();
  return `*${stage2}`;
}

function empireName(id) {
  if (id === 1) return "Shinsoo";
  if (id === 2) return "Chunjo";
  return "Jinno";
}

function createDataService(config, ssCtx) {
  if (!ssCtx || !ssCtx.signature) {
    throw new Error("DataService requires an active ShardStats runtime context.");
  }

  return {
    async getServerStatus() {
      if (config.demoMode) {
        return {
          onlineTotal: demoState.onlineTotal,
          online24h: demoState.online24h,
          channels: demoState.channels,
          empires: demoState.empires,
        };
      }
      try {
        const db = getPool(config);
        const [rows] = await db.query(
          `SELECT COUNT(*) AS cnt FROM ${config.db.playerDb}.player WHERE DATE_SUB(NOW(), INTERVAL 15 MINUTE) < last_play`
        );
        return {
          onlineTotal: rows[0]?.cnt ?? 0,
          online24h: (rows[0]?.cnt ?? 0) * 3,
          channels: demoState.channels,
          empires: demoState.empires,
        };
      } catch {
        return { onlineTotal: 0, online24h: 0, channels: demoState.channels, empires: demoState.empires };
      }
    },

    async getNews() {
      return demoState.news;
    },

    async getBossKills() {
      return demoState.bossKills;
    },

    async getRankings() {
      if (config.demoMode) {
        return { players: demoState.topPlayers, guilds: demoState.topGuilds };
      }
      const db = getPool(config);
      const [pRows] = await db.query(`
        SELECT p.name, p.level, p.playtime, pi.empire, IFNULL(g.name, '-') AS guild
        FROM ${config.db.playerDb}.player p
        LEFT JOIN ${config.db.playerDb}.player_index pi ON pi.id = p.account_id
        LEFT JOIN ${config.db.playerDb}.guild_member gm ON gm.pid = p.id
        LEFT JOIN ${config.db.playerDb}.guild g ON g.id = gm.guild_id
        ORDER BY p.level DESC, p.exp DESC
        LIMIT 25
      `);
      const [gRows] = await db.query(`
        SELECT g.name, g.level, g.win AS wins, g.ladder_point AS points, IFNULL(pi.empire, 3) AS empire
        FROM ${config.db.playerDb}.guild g
        LEFT JOIN ${config.db.playerDb}.player p ON p.id = g.master
        LEFT JOIN ${config.db.playerDb}.player_index pi ON pi.id = p.account_id
        ORDER BY g.ladder_point DESC, g.level DESC
        LIMIT 15
      `);
      return {
        players: pRows.map((r, i) => ({
          rank: i + 1,
          name: r.name,
          level: r.level,
          empire: empireName(r.empire),
          guild: r.guild,
          playtime: `${Math.round((r.playtime || 0) / 60)}h`,
        })),
        guilds: gRows.map((r, i) => ({
          rank: i + 1,
          name: r.name,
          level: r.level,
          empire: empireName(r.empire),
          wins: r.wins,
          points: r.points,
        })),
      };
    },

    async registerAccount({ username, password, email, deleteCode }) {
      const cleanUser = String(username || "").trim();
      const cleanEmail = String(email || "").trim();
      const cleanCode = String(deleteCode || "1234567").replace(/\D/g, "").slice(0, 7) || "1234567";

      if (!/^[a-zA-Z0-9_]{4,16}$/.test(cleanUser)) {
        return { ok: false, message: "Username must be 4-16 alphanumeric characters." };
      }
      if (!password || password.length < 6) {
        return { ok: false, message: "Password must be at least 6 characters." };
      }
      if (!cleanEmail.includes("@")) {
        return { ok: false, message: "Please enter a valid email address." };
      }

      if (config.demoMode) {
        if (demoState.registeredUsers.has(cleanUser.toLowerCase())) {
          return { ok: false, message: "This username is already taken." };
        }
        demoState.registeredUsers.add(cleanUser.toLowerCase());
        return { ok: true, message: `Account "${cleanUser}" created successfully (Demo Mode).` };
      }

      const db = getPool(config);
      const [exists] = await db.query(
        `SELECT id FROM ${config.db.accountDb}.account WHERE login = ? LIMIT 1`,
        [cleanUser]
      );
      if (exists.length > 0) {
        return { ok: false, message: "This username is already taken." };
      }

      await db.query(
        `INSERT INTO ${config.db.accountDb}.account (login, password, social_id, email, status) VALUES (?, ?, ?, ?, 'OK')`,
        [cleanUser, mysqlOldPasswordHash(password), cleanCode, cleanEmail]
      );
      return { ok: true, message: `Account "${cleanUser}" created! You can now log in.` };
    },

    async grantVoteEp(playerName, amount) {
      if (config.demoMode) {
        return { ok: true, demo: true, playerName, amount };
      }
      const db = getPool(config);
      await db.query(
        `UPDATE ${config.db.accountDb}.account SET coins = coins + ? WHERE login = ?`,
        [amount, playerName]
      );
      return { ok: true, demo: false, playerName, amount };
    },
  };
}

module.exports = { createDataService };
