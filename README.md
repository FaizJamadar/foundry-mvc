# 🏭 Foundry MVC — Worker Guidance App

A mobile-first MVC web app for foundry factory workers. Guides low-qualified labor through step-by-step casting processes with visual instructions, temperature alerts, QR code scanning, and voice prompts in **English & Marathi**.

---

## 📸 Features

- **QR Code Scanning** — Scan a part's QR code to instantly load its process steps
- **Step-by-Step Stage Gating** — Workers must check off each stage before the next unlocks
- **Temperature Alerts** — Color-coded Red/Green indicators with pulsing alerts for heat stages
- **Voice Prompts** — Automatic audio alerts for temperature-critical stages
- **English / मराठी Toggle** — Full UI + voice switch between English and Marathi
- **Inventory Dashboard** — Track raw material stock levels with low-stock warnings
- **Mobile-First UI** — Large icons, minimal text, works on phones and tablets

---

## 🗂️ Project Structure (MVC)

```
├── models/           # Data layer (Product, Inventory, WorkSession)
├── controllers/      # Business logic (productController, inventoryController)
├── routes/           # Express route definitions
├── views/            # EJS templates (home, session, product, inventory, qr)
│   └── partials/     # Shared header/footer
├── public/
│   ├── css/          # Mobile-first stylesheet
│   └── js/           # Client JS — i18n engine, voice alerts
├── db/
│   ├── database.js   # lowdb setup
│   └── seed.js       # Sample data (5 parts, 7 inventory items)
├── server.js         # Express entry point
└── setup.bat         # One-click setup for Windows
```

---

## 🚀 Quick Start

### Prerequisites
- [Node.js LTS](https://nodejs.org) installed

### Windows (one click)
Double-click `setup.bat` — it installs dependencies, seeds the database, and starts the server.

### Manual
```bash
npm install
node db/seed.js
npm start
```

Open **http://localhost:3000** in your browser.

---

## 🔄 How It Works

1. Worker scans QR code on a part bin → app loads that part's process
2. Step-by-step instructions shown one at a time
3. Worker taps **Done** to advance (with confirmation prompt)
4. Temperature stages trigger automatic voice alert
5. Progress bar tracks completion across all stages
6. Final screen confirms job complete with voice feedback

---

## 🌐 Language Support

Click the **मराठी** button in the navbar to switch the entire UI to Marathi including:
- All labels, buttons, instructions
- Stage names and process steps
- Voice alerts (uses `mr-IN` voice, falls back to `hi-IN` if unavailable)

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js + Express |
| Templating | EJS |
| Database | lowdb (JSON file, no setup needed) |
| Frontend | Vanilla JS + CSS (no framework) |
| QR Generation | qrcode npm package |
| Voice | Web Speech API |

---

## 📦 Sample Parts Included

| Part | Metal | Stages |
|------|-------|--------|
| Engine Block A | Gray Iron | 6 |
| Brake Drum B | Ductile Iron | 7 |
| Pump Housing C | Aluminum Alloy | 6 |
| Valve Body D | Bronze | 6 |
| Flywheel E | Gray Iron | 6 |

---

## 📋 Scripts

```bash
npm start        # Start production server
npm run dev      # Start with auto-reload (nodemon)
node db/seed.js  # Re-seed the database
```

---

## 🔮 Future Improvements

- PostgreSQL for production scale (400+ parts)
- Worker login / shift tracking
- Admin panel to add/edit parts and stages
- PWA support for offline use
- Camera-based QR scanning in browser
