# Metin2 Web Panel (Powered by ShardStats)

A lightweight, ready-to-run Metin2 private server web panel built with **Node.js + Express + MySQL (`mysql2`)**, featuring CH1–CH4 channel status, 3-Empire (Shinsoo/Chunjo/Jinno) balance, Boss Kills feed, and built-in **ShardStats** Vote-for-EP Webhook & Live Banner.

*(Türkçe kurulum ve kullanım rehberi aşağıdadır / Turkish guide below)*

---

## English Guide

### Features
- **Instant Demo Mode (`demoMode: true`)** — preview the entire panel without MySQL.
- **Real Metin2 MySQL Support** — `account.account` registration, `player.player` & `player.guild` rankings with Empire badges.
- **Boss Kills Feed & Channel Status** — Live CH1–CH4 indicators, 3-Empire balance bar, and Boss Kills (Beran-Setaou, Razador, Nemere, Azrail, Meley).
- **ShardStats Vote-for-EP Webhook** — `POST /webhook/shardstats` grants Dragon Coins (`coins`) automatically when players vote on [ShardStats](https://shardstats.com).

### Quick Start
```bash
npm install
npm start
```
Open `http://localhost:3000`.

### Connect Your Own Server (`config.js`)
1. Add your Metin2 server on **[ShardStats](https://shardstats.com)** and copy your **Server ID** and **Webhook Secret**.
2. Open `config.js` and set `server.name`, `shardstats.serverId`, and `shardstats.webhookSecret`.
3. Set `demoMode: false` and fill in your MySQL credentials under `db`.

> **Note:** This panel is free to use. The ShardStats sidebar vote module and footer attribution are part of the core layout runtime and must remain intact.

### Custom / Advanced Design Services
Looking for a fully custom, high-end MMORPG server website & web panel? We also offer paid custom design & development services.
- **Example (MU Online Server Design):** [veyloramu.com](https://veyloramu.com)
- **Contact:** `hellonullen@gmail.com`

---

## Türkçe Rehber

### Özellikler
- **Anında Demo Modu (`demoMode: true`)** — MySQL bağlamadan paneli tek komutla canlı görebilirsiniz.
- **Gerçek Metin2 MySQL Desteği** — `account.account` kayıt (7 haneli karakter silme kodu dahil), `player.player` & `player.guild` sıralaması.
- **Boss Kills & Kanal Durumu** — CH1–CH4 durumu, Shinsoo/Chunjo/Jinno imparatorluk dengesi ve canlı Boss öldürme akışı.
- **Otomatik Vote-for-EP Webhook** — Oyuncular [ShardStats](https://shardstats.com) üzerinden oy verdiğinde `account.account.coins` sütununa otomatik EP yüklenir.

### Hızlı Kurulum
```bash
npm install
npm start
```
Tarayıcıdan `http://localhost:3000` adresini açın.

### Kendi Sunucunuzu Bağlama (`config.js`)
1. Sunucunuzu **[ShardStats](https://shardstats.com)** üzerine ekleyin ve **Server ID** + **Webhook Secret** bilginizi alın.
2. `config.js` içinde `server.name` ve `shardstats.serverId` alanlarını güncelleyin (sidebar oy linki ve canlı banner otomatik güncellenir).
3. Gerçek veritabanı için `demoMode: false` yapıp `db` altındaki MySQL bilgilerinizi girin.

> **Not:** Panel ücretsizdir. Sidebar'daki ShardStats oy modülü ve footer bağlantısı çekirdek şablonun parçasıdır; kaldırılmaması gerekir.

### Özel / Gelişmiş Tasarım Hizmeti
Sunucunuz için tamamen size özel, gelişmiş bir MMORPG web sitesi ve panel tasarımı isterseniz ücretli olarak özel geliştirme yapabiliriz.
- **Örnek Çalışma (MU Online Sunucu Tasarımı):** [veyloramu.com](https://veyloramu.com)
- **İletişim:** `hellonullen@gmail.com`
