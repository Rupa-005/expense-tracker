// ── app.js — Application logic: init, events, actions ──

const today = new Date().toISOString().slice(0, 10);

/* ── Boot ── */
window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('f-date').value = today;

  initDB().then(() => {
    renderAll();
  }).catch(err => {
    console.error('DB init failed:', err);
  });
});

/* ── Add expense ── */
function addExpense() {
  const desc  = document.getElementById('f-desc').value.trim();
  const amt   = parseFloat(document.getElementById('f-amt').value);
  const date  = document.getElementById('f-date').value;
  const cat   = document.getElementById('f-cat').value;
  const notes = document.getElementById('f-notes').value.trim();

  if (!desc || !amt || amt <= 0 || !date) {
    alert('Please fill in description, amount and date.');
    return;
  }

  const q = `INSERT INTO expenses (description, amount, category, date, notes)\nVALUES ('${desc}', ${amt.toFixed(2)}, '${cat}', '${date}', '${notes}')`;
  setLastSQL(q);

  execDB(
    'INSERT INTO expenses (description, amount, category, date, notes) VALUES (?,?,?,?,?)',
    [desc, amt, cat, date, notes]
  );

  // Reset form fields
  document.getElementById('f-desc').value  = '';
  document.getElementById('f-amt').value   = '';
  document.getElementById('f-notes').value = '';
  document.getElementById('f-date').value  = today;

  renderAll();
}

/* ── Delete expense ── */
function deleteExpense(id) {
  const q = `DELETE FROM expenses WHERE id = ${id}`;
  setLastSQL(q);
  execDB('DELETE FROM expenses WHERE id = ?', [id]);
  renderAll();
}

/* ── Tab switching ── */
function switchTab(name, btn) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById('panel-' + name).classList.add('active');
  btn.classList.add('active');

  // Lazy render for panels that aren't always refreshed
  if (name === 'monthly')    renderMonthly();
  if (name === 'categories') renderCategories();
}

/* ── CSV Export ── */
function exportCSV() {
  const res = queryDB('SELECT id, description, amount, category, date, notes FROM expenses ORDER BY date DESC');
  if (!res || !res.values.length) {
    alert('No data to export.');
    return;
  }

  const headers = ['ID', 'Description', 'Amount', 'Category', 'Date', 'Notes'];
  const rows    = res.values.map(r =>
    r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')
  );
  const csv  = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = `expenses_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
}

/* ── Keyboard shortcut: Ctrl/Cmd + Enter to run SQL ── */
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    const sqlPanel = document.getElementById('panel-sql');
    if (sqlPanel.classList.contains('active')) runSQL();
  }
});
