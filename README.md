# 💰 Expense Tracker — SQLite in the Browser

A fully client-side expense tracker powered by **SQL.js** (SQLite compiled to WebAssembly).
No backend, no server, no installation required — just open `index.html` in any browser.

---

## 📁 Folder Structure

```
expense-tracker/
├── index.html          # Main HTML (structure & tab panels)
├── style.css       # All styles & CSS variables
├── js/
│   ├── db.js           # SQLite init, seed data, queryDB / execDB helpers
│   ├── render.js       # DOM rendering (stats, table, charts, SQL console)
│   └── app.js          # App logic (boot, add, delete, tabs, CSV export)
└── README.md
```

---

## 🚀 How to Run

1. Open `index.html` directly in **Chrome**, **Edge**, or **Firefox**.
2. That's it — no npm, no build step, no server needed.

> ⚠️ **Note:** Because SQL.js loads a `.wasm` file from a CDN, you need an internet
> connection on first load. After that the page is self-contained in memory.

---

## ✨ Features

| Feature | Description |
|---|---|
| **Add expenses** | Description, amount, date, category, notes |
| **Filter & sort** | By category, month, or sort order |
| **Stats bar** | Total records, total spent, this month, average, largest |
| **Monthly tab** | Card summary + bar chart per month using `GROUP BY strftime(...)` |
| **Categories tab** | Color-coded bars + breakdown table with count / total / avg |
| **SQL Console** | Write & run any custom SQL query live against the database |
| **Quick queries** | 7 preset queries you can load with one click |
| **CSV Export** | Downloads all expenses as a `.csv` file |
| **Last SQL display** | Every action shows its SQL query at the bottom of the table |
| **Keyboard shortcut** | `Ctrl/Cmd + Enter` runs the SQL Console query |

---

## 🗄️ Database Schema

```sql
CREATE TABLE expenses (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  description TEXT    NOT NULL,
  amount      REAL    NOT NULL,
  category    TEXT    NOT NULL,
  date        TEXT    NOT NULL,
  notes       TEXT
);
```

---

## 🛠️ Tech Stack

- **SQL.js 1.10.2** — SQLite compiled to WebAssembly (CDN)
- **Google Fonts** — Fraunces (display) + DM Sans (body) + DM Mono (code)
- Vanilla HTML / CSS / JS — zero frameworks, zero dependencies to install

---

## 📝 Extending the Project

- **Persistence** — Save the database to `localStorage` using `db.export()` on `beforeunload`
- **Charts** — Plug in Chart.js for pie/line charts in the Categories or Monthly panels
- **Backend** — Replace SQL.js with a real SQLite / PostgreSQL backend via a REST API
- **Auth** — Add login so multiple users can track their own expenses separately
