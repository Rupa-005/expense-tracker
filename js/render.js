// ── render.js — All DOM rendering functions ──

/* ── Helpers ── */

/** Format number as Indian currency string with 2 decimals */
function fmt(n) {
  return Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Format number as Indian integer string */
function fmtInt(n) {
  return Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

/** Show the last executed SQL query in the footer bar */
function setLastSQL(q) {
  document.getElementById('sql-preview').textContent = q.trim();
}

/* ── Stats row ── */

function renderStats() {
  const res = queryDB('SELECT COUNT(*), SUM(amount), MAX(amount), AVG(amount) FROM expenses');
  const [cnt, total, maxE, avg] = res.values[0];
  const mRes = queryDB(`SELECT SUM(amount) FROM expenses WHERE strftime('%Y-%m', date) = strftime('%Y-%m', 'now')`);
  const thisMonth = mRes.values[0][0] || 0;

  document.getElementById('stats-row').innerHTML = `
    <div class="stat"><div class="stat-label">Total records</div><div class="stat-value accent">${cnt}</div></div>
    <div class="stat"><div class="stat-label">Total spent</div><div class="stat-value red">₹${fmtInt(total || 0)}</div></div>
    <div class="stat"><div class="stat-label">This month</div><div class="stat-value">₹${fmtInt(thisMonth)}</div></div>
    <div class="stat"><div class="stat-label">Avg per expense</div><div class="stat-value">₹${fmtInt(avg || 0)}</div></div>
    <div class="stat"><div class="stat-label">Largest expense</div><div class="stat-value">₹${fmtInt(maxE || 0)}</div></div>
  `;
}

/* ── Expenses table ── */

function renderTable() {
  const cat   = document.getElementById('fil-cat').value;
  const month = document.getElementById('fil-month').value;
  const sort  = document.getElementById('fil-sort').value;

  const conditions = [];
  if (cat)   conditions.push(`category = '${cat}'`);
  if (month) conditions.push(`strftime('%Y-%m', date) = '${month}'`);
  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

  const q = `SELECT id, description, category, date, amount, COALESCE(notes,'') AS notes
FROM expenses
${where}
ORDER BY ${sort}`;
  setLastSQL(q);

  const res = queryDB(q);
  const tbody = document.getElementById('expense-body');

  if (!res || !res.values.length) {
    tbody.innerHTML = `<tr class="empty-row"><td colspan="6">no expenses found · try changing filters</td></tr>`;
    return;
  }

  tbody.innerHTML = res.values.map(([id, desc, cat, date, amt, notes]) => {
    const col = CAT_COLORS[cat] || '#9a9791';
    return `<tr>
      <td title="${desc}">${desc}</td>
      <td><span class="badge" style="background:${col}22;color:${col};">${cat}</span></td>
      <td style="font-family:var(--mono);font-size:12px;">${date}</td>
      <td class="amt-cell">₹${fmt(amt)}</td>
      <td style="color:var(--text3);" title="${notes}">${notes}</td>
      <td><button class="del-btn" onclick="deleteExpense(${id})" title="Delete">✕</button></td>
    </tr>`;
  }).join('');
}

/* ── Monthly panel ── */

const MONTH_NAMES = {
  '01':'Jan','02':'Feb','03':'Mar','04':'Apr','05':'May','06':'Jun',
  '07':'Jul','08':'Aug','09':'Sep','10':'Oct','11':'Nov','12':'Dec'
};

function renderMonthly() {
  const res = queryDB(`
    SELECT strftime('%Y-%m', date) AS month,
           ROUND(SUM(amount), 2)   AS total,
           COUNT(*)                AS cnt
    FROM expenses
    GROUP BY month
    ORDER BY month DESC
  `);

  const grid = document.getElementById('month-grid');
  const bars = document.getElementById('monthly-bars');

  if (!res || !res.values.length) {
    grid.innerHTML = '<p style="color:var(--text3);font-family:var(--mono);font-size:12px;">no data yet</p>';
    bars.innerHTML = '';
    return;
  }

  const rows = res.values;
  const max  = Math.max(...rows.map(r => r[1]));

  grid.innerHTML = rows.map(([m, total, cnt]) => {
    const [yr, mo] = m.split('-');
    return `<div class="month-card">
      <div class="month-name">${MONTH_NAMES[mo]} ${yr}</div>
      <div class="month-total">₹${fmtInt(total)}</div>
      <div class="month-count">${cnt} expense${cnt > 1 ? 's' : ''}</div>
    </div>`;
  }).join('');

  bars.innerHTML = rows.map(([m, total]) => {
    const [yr, mo] = m.split('-');
    const pct = max > 0 ? (total / max * 100).toFixed(1) : 0;
    return `<div class="bar-row">
      <span class="bar-label">${MONTH_NAMES[mo]} ${yr}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:var(--accent);"></div></div>
      <span class="bar-amt">₹${fmtInt(total)}</span>
    </div>`;
  }).join('');
}

/* ── Categories panel ── */

function renderCategories() {
  const res = queryDB(`
    SELECT category,
           COUNT(*)                AS cnt,
           ROUND(SUM(amount), 2)   AS total,
           ROUND(AVG(amount), 2)   AS avg
    FROM expenses
    GROUP BY category
    ORDER BY total DESC
  `);

  const bars    = document.getElementById('category-bars');
  const catBody = document.getElementById('cat-table-body');

  if (!res || !res.values.length) {
    bars.innerHTML = catBody.innerHTML = '';
    return;
  }

  const rows = res.values;
  const max  = Math.max(...rows.map(r => r[2]));

  bars.innerHTML = rows.map(([cat, , total]) => {
    const col = CAT_COLORS[cat] || '#9a9791';
    const pct = max > 0 ? (total / max * 100).toFixed(1) : 0;
    return `<div class="bar-row">
      <span class="bar-label" style="color:${col};">${cat}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${col};"></div></div>
      <span class="bar-amt">₹${fmtInt(total)}</span>
    </div>`;
  }).join('');

  catBody.innerHTML = rows.map(([cat, cnt, total, avg]) => {
    const col = CAT_COLORS[cat] || '#9a9791';
    return `<tr>
      <td><span class="badge" style="background:${col}22;color:${col};">${cat}</span></td>
      <td style="font-family:var(--mono);font-size:12px;">${cnt}</td>
      <td class="amt-cell">₹${fmt(total)}</td>
      <td class="amt-cell">₹${fmt(avg)}</td>
    </tr>`;
  }).join('');
}

/* ── SQL console ── */

function runSQL() {
  const q    = document.getElementById('sql-input').value.trim();
  const area = document.getElementById('sql-result-area');
  if (!q) return;

  try {
    const res = db.exec(q);
    if (!res.length) {
      area.innerHTML = `<div class="sql-ok">✓ Query executed successfully · no rows returned</div>`;
      renderAll(); // refresh UI in case of INSERT/UPDATE/DELETE
      return;
    }
    const cols = res[0].columns;
    const rows = res[0].values;
    area.innerHTML = `
      <div class="sql-result">
        <div class="table-wrap" style="max-height:360px;overflow-y:auto;">
          <table>
            <thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead>
            <tbody>${rows.map(r => `<tr>${r.map(v => `<td>${v ?? 'NULL'}</td>`).join('')}</tr>`).join('')}</tbody>
          </table>
        </div>
        <div style="font-size:11px;color:var(--text3);font-family:var(--mono);margin-top:8px;">
          ${rows.length} row${rows.length !== 1 ? 's' : ''} returned
        </div>
      </div>`;
  } catch (e) {
    area.innerHTML = `<div class="sql-error">✕ Error: ${e.message}</div>`;
  }
}

function clearResult() {
  document.getElementById('sql-result-area').innerHTML = '';
}

function setQuery(q) {
  document.getElementById('sql-input').value = q;
}

/* ── Convenience: render everything ── */
function renderAll() {
  renderStats();
  renderTable();
}
