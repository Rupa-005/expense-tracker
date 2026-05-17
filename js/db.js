// ── db.js — Database initialisation & seed data ──

const CAT_COLORS = {
  Food:          '#3ecfaa',
  Transport:     '#5b9ef0',
  Shopping:      '#e06090',
  Health:        '#e85555',
  Entertainment: '#9b7ef0',
  Utilities:     '#f0a83e',
  Other:         '#9a9791'
};

let db; // global SQLite database instance

const SEED_DATA = [
  ['Grocery store',   850,  'Food',          '2026-03-01', 'Weekly shopping'],
  ['Auto rickshaw',   120,  'Transport',     '2026-03-02', ''],
  ['Movie tickets',   600,  'Entertainment', '2026-03-05', 'Avengers'],
  ['Electricity bill',1200, 'Utilities',     '2026-03-06', 'March bill'],
  ['Restaurant lunch',450,  'Food',          '2026-03-10', ''],
  ['Medicines',       320,  'Health',        '2026-03-12', 'Pharmacy'],
  ['T-shirts',        999,  'Shopping',      '2026-03-15', 'Myntra sale'],
  ['Bus pass',        250,  'Transport',     '2026-03-20', 'Monthly pass'],
  ['Coffee shop',     180,  'Food',          '2026-04-01', ''],
  ['Internet bill',   699,  'Utilities',     '2026-04-03', 'Airtel'],
  ['Doctor visit',    500,  'Health',        '2026-04-05', ''],
  ['Dinner out',      780,  'Food',          '2026-04-08', 'Birthday dinner'],
  ['Cab ride',        340,  'Transport',     '2026-04-10', ''],
  ['New shoes',      1499,  'Shopping',      '2026-04-12', 'Nike'],
  ['Streaming sub',   199,  'Entertainment', '2026-04-15', 'Netflix'],
  ['Grocery run',     920,  'Food',          '2026-05-01', ''],
  ['Water bill',      300,  'Utilities',     '2026-05-02', ''],
  ['Gym fee',         800,  'Health',        '2026-05-04', 'Monthly'],
  ['Petrol',          550,  'Transport',     '2026-05-06', ''],
  ['Pizza',           420,  'Food',          '2026-05-08', 'Dominos'],
];

/**
 * Initialise SQL.js, create the expenses table, and seed demo data.
 * Called once on page load from app.js.
 */
function initDB() {
  return initSqlJs({
    locateFile: f => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.2/${f}`
  }).then(SQL => {
    db = new SQL.Database();

    db.run(`
      CREATE TABLE IF NOT EXISTS expenses (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        description TEXT    NOT NULL,
        amount      REAL    NOT NULL,
        category    TEXT    NOT NULL,
        date        TEXT    NOT NULL,
        notes       TEXT
      );
    `);

    SEED_DATA.forEach(([desc, amt, cat, date, notes]) => {
      db.run(
        'INSERT INTO expenses (description, amount, category, date, notes) VALUES (?,?,?,?,?)',
        [desc, amt, cat, date, notes]
      );
    });
  });
}

/**
 * Run a SELECT query and return { columns, values } or null.
 */
function queryDB(sql, params = []) {
  const res = db.exec(sql, params);
  return res.length ? res[0] : null;
}

/**
 * Run a non-SELECT statement (INSERT / UPDATE / DELETE).
 */
function execDB(sql, params = []) {
  db.run(sql, params);
}
