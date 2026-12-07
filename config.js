module.exports = {
  // Panel server port
  port: Number(process.env.PORT) || 3000,

  // Set to false when connecting to your real Metin2 MySQL database
  demoMode: true,

  // Metin2 Server Information
  server: {
    name: "ShardStats MT2",
    tagline: "Lv. 1–105 • Oldschool Emek • International Metin2",
    maxLevel: 105,
    type: "1-105 Emek",
    expRate: "100%",
    yangRate: "100%",
    dropRate: "100%",
    discordUrl: "https://discord.gg/shardstats",
    downloadLinks: [
      { label: "Full Client (Patcher Included)", size: "1.9 GB", url: "#download-direct", mirror: "EU Direct" },
      { label: "Google Drive Mirror", size: "1.9 GB", url: "#download-gdrive", mirror: "Global" },
      { label: "MEGA.nz Mirror", size: "1.9 GB", url: "#download-mega", mirror: "Global" },
    ],
  },

  // ShardStats Integration (Get your Server ID & Webhook Secret from https://shardstats.com/dashboard)
  shardstats: {
    serverId: "mt2-shardstats-105",
    bannerTheme: "red", // "red" | "gold" | "shard" | "light"
    widgetStyle: "red", // "red" | "gold" | "dark"
    webhookSecret: process.env.SHARDSTATS_WEBHOOK_SECRET || "change-this-webhook-secret",
    voteRewardEp: 50,
  },

  // MySQL Configuration (used when demoMode is false)
  db: {
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "password",
    accountDb: process.env.DB_ACCOUNT || "account",
    playerDb: process.env.DB_PLAYER || "player",
  },
};
