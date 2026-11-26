import { SITE_DATA } from "./data.js";

const fmt = n => new Intl.NumberFormat("id-ID").format(Math.round(n));
const formatRupiah = n => `Rp${fmt(n)}`;
const formatJt = n => `Rp${(n / 1000000).toFixed(1).replace('.', ',')} jt`;
const escapeHtml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const catById = Object.fromEntries(SITE_DATA.categories.map(c => [c.id, c]));
const catIds = SITE_DATA.categories.map(c => c.id);
const needCats = ["hunian", "makanan", "transportasi", "pendidikan", "kesehatan", "utilitas"];
const wantCats = ["hiburan"];
const saveCats = ["tabungan"];

function sumBy(items, key) { return items.reduce((a, i) => a + (i[key] || 0), 0); }
function filterNov(txs) { return txs.filter(t => t.date.startsWith("2026-11")); }
function expenseByCat(txs) {
  const map = {};
  for (const t of txs) if (t.kind === "expense" && t.category) map[t.category] = (map[t.category] || 0) + t.amount;
  return map;
}
function monthKey(d) { return d.slice(0, 7); }
function monthlyExpenses(txs, month) {
  return txs.filter(t => t.kind === "expense" && monthKey(t.date) === month).reduce((a, t) => a + t.amount, 0);
}
function monthlyIncome(txs, month) {
  return txs.filter(t => t.kind === "income" && monthKey(t.date) === month).reduce((a, t) => a + t.amount, 0);
}

function donutChart(items) {
  const total = sumBy(items, "value");
  if (!total) return `<div class="empty-state"><p>Tidak ada data</p></div>`;
  const R = 80, circ = 2 * Math.PI * R;
  let offset = 0;
  const segments = items.map((it, i) => {
    const pct = it.value / total;
    const dash = pct * circ;
    const gap = circ - dash;
    const color = it.color || `hsl(${i * 360 / items.length} 70% 45%)`;
    const seg = `<path d="M 100 100 m -${R} 0 a ${R} ${R} 0 1 1 ${2*R} 0 a ${R} ${R} 0 1 1 -${2*R} 0" stroke="${color}" stroke-width="60" fill="none" stroke-dasharray="${dash} ${gap}" stroke-dashoffset="${-offset}" transform="rotate(-90 100 100)"><title>${escapeHtml(it.label)}: ${formatRupiah(it.value)}</title></path>`;
    offset += dash;
    return seg;
  }).join("");
  const legend = items.map(it => `<li class="donut-legend-item"><span class="donut-legend-dot" style="background:${it.color}"></span>${escapeHtml(it.label)}<span class="donut-legend-value">${formatRupiah(it.value)}</span></li>`).join("");
  return `<div style="max-width:320px;margin:0 auto"><svg class="chart-svg" viewBox="0 0 200 200" role="img" aria-label="Donat pengeluaran per kategori total ${formatRupiah(total)}"><g>${segments}</g><text x="100" y="95" text-anchor="middle" font-size="18" font-weight="700" font-family="var(--font-mono)">${formatJt(total)}</text><text x="100" y="120" text-anchor="middle" font-size="11" fill="var(--color-text-muted)">Total Nov</text></svg><ul class="donut-legend" role="list">${legend}</ul></div>`;
}

function barChart(items, color = "var(--color-primary)") {
  if (!items.length) return `<div class="empty-state"><p>Tidak ada data</p></div>`;
  const maxVal = Math.max(...items.map(i => i.value));
  const h = 220, topPad = 30, bottomPad = 40, leftPad = 58, w = Math.max(400, items.length * 50);
  const barW = (w - leftPad) / items.length * 0.6;
  const gap = (w - leftPad) / items.length * 0.4;
  const scale = (h - topPad - bottomPad) / (maxVal || 1);
  const bars = items.map((it, i) => {
    const x = leftPad + i * (barW + gap) + gap / 2;
    const bh = it.value * scale;
    const y = h - bottomPad - bh;
    return `<rect x="${x}" y="${y}" width="${barW}" height="${bh}" fill="${color}" rx="2"/><text x="${x + barW/2}" y="${y - 4}" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--color-text)">${formatJt(it.value)}</text><text x="${x + barW/2}" y="${h - bottomPad + 16}" text-anchor="middle" font-size="11" fill="var(--color-text-muted)">${escapeHtml(it.label)}</text>`;
  }).join("");
  const yAxis = [0, maxVal/2, maxVal].map(v => `<line x1="${leftPad-5}" y1="${h - bottomPad - v*scale}" x2="${leftPad}" y2="${h - bottomPad - v*scale}" stroke="var(--color-border)"/><text x="${leftPad-8}" y="${h - bottomPad - v*scale + 4}" text-anchor="end" font-size="10" fill="var(--color-text-muted)">${formatJt(v)}</text>`).join("");
  return `<svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Batang pengeluaran bulanan"><line x1="${leftPad}" y1="${topPad}" x2="${leftPad}" y2="${h - bottomPad}" stroke="var(--color-border)"/><line x1="${leftPad}" y1="${h - bottomPad}" x2="${w}" y2="${h - bottomPad}" stroke="var(--color-border)"/>${yAxis}${bars}</svg>`;
}

function groupedBarChart(items) {
  if (!items.length) return `<div class="empty-state"><p>Tidak ada data</p></div>`;
  const maxVal = Math.max(...items.flatMap(i => [i.income, i.expenses]));
  const h = 220, topPad = 30, bottomPad = 40, leftPad = 60;
  const n = items.length, groupW = Math.max(400, n * 70) / n, barW = groupW * 0.35, gap = groupW * 0.15;
  const scale = (h - topPad - bottomPad) / (maxVal || 1);
  const bars = items.map((it, i) => {
    const cx = leftPad + i * groupW + groupW / 2;
    const x1 = cx - barW - gap/2, x2 = cx + gap/2;
    const h1 = it.income * scale, h2 = it.expenses * scale;
    const y1 = h - bottomPad - h1, y2 = h - bottomPad - h2;
    return `<rect x="${x1}" y="${y1}" width="${barW}" height="${h1}" fill="var(--color-green)" rx="2"/><text x="${x1 + barW/2}" y="${y1 - 4}" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="var(--color-green-text)">${formatJt(it.income)}</text><rect x="${x2}" y="${y2}" width="${barW}" height="${h2}" fill="var(--color-coral)" rx="2"/><text x="${x2 + barW/2}" y="${y2 - 4}" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="var(--color-coral-text)">${formatJt(it.expenses)}</text><text x="${cx}" y="${h - bottomPad + 16}" text-anchor="middle" font-size="11" fill="var(--color-text-muted)">${escapeHtml(it.label)}</text>`;
  }).join("");
  const yAxis = [0, maxVal/2, maxVal].map(v => `<line x1="${leftPad-5}" y1="${h - bottomPad - v*scale}" x2="${leftPad}" y2="${h - bottomPad - v*scale}" stroke="var(--color-border)"/><text x="${leftPad-8}" y="${h - bottomPad - v*scale + 4}" text-anchor="end" font-size="10" fill="var(--color-text-muted)">${formatJt(v)}</text>`).join("");
  const legend = `<div style="display:flex;gap:16px;justify-content:center;margin-top:8px"><span style="display:flex;align-items:center;gap:6px"><span style="width:12px;height:12px;background:var(--color-green);border-radius:2px"></span>Pemasukan</span><span style="display:flex;align-items:center;gap:6px"><span style="width:12px;height:12px;background:var(--color-coral);border-radius:2px"></span>Pengeluaran</span></div>`;
  return `<svg class="chart-svg" viewBox="0 0 ${leftPad + n * groupW} ${h}" role="img" aria-label="Batang berkelompok pemasukan vs pengeluaran"><line x1="${leftPad}" y1="${topPad}" x2="${leftPad}" y2="${h - bottomPad}" stroke="var(--color-border)"/><line x1="${leftPad}" y1="${h - bottomPad}" x2="${leftPad + n * groupW}" y2="${h - bottomPad}" stroke="var(--color-border)"/>${yAxis}${bars}</svg>${legend}`;
}

function kpiCard(label, value, cls = "") {
  return `<div class="kpi-card ${cls}"><div class="kpi-card-header"><span class="kpi-card-label">${escapeHtml(label)}</span></div><div class="kpi-value">${formatRupiah(value)}</div></div>`;
}

function catCard(cat, actual, planned = 0) {
  const pct = planned ? Math.min(100, Math.round(actual / planned * 100)) : 0;
  const status = actual > planned ? "over" : pct >= 90 ? "near" : "ok";
  return `<a href="#category/${cat.id}" class="card" style="text-decoration:none;color:inherit;display:block"><div class="card-body" style="padding:16px"><div style="display:flex;align-items:center;gap:12px;margin-bottom:8px"><span class="badge" style="background:${cat.color}22;color:${cat.color}">${escapeHtml(cat.badge)}</span><strong>${escapeHtml(cat.name)}</strong></div><div class="stat-list" style="margin:0"><div class="stat-item"><span class="stat-label">Anggaran</span><span class="stat-value">${formatRupiah(planned)}</span></div><div class="stat-item"><span class="stat-label">Realisasi Nov</span><span class="stat-value">${formatRupiah(actual)}</span></div><div class="stat-item"><span class="stat-label">Terpakai</span><div class="progress" style="width:100%"><div class="progress-fill" style="width:${pct}%;background:${cat.color}"></div></div></div></div></div></a>`;
}

function renderDashboard(state) {
  const novTxs = filterNov(state.transactions);
  const incomeNov = novTxs.filter(t => t.kind === "income").reduce((a, t) => a + t.amount, 0);
  const expenseNov = novTxs.filter(t => t.kind === "expense").reduce((a, t) => a + t.amount, 0);
  const savingNov = novTxs.filter(t => t.kind === "expense" && t.category === "tabungan").reduce((a, t) => a + t.amount, 0);
  const remainder = incomeNov - expenseNov;
  const expByCat = expenseByCat(novTxs);
  const donutItems = Object.entries(expByCat).map(([id, v]) => ({ label: catById[id]?.name || id, value: v, color: catById[id]?.color || "#888" }));
  const barItems = state.monthly.slice(-5).map(m => ({ label: m.month, value: m.expenses }));
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const bps = SITE_DATA.references.find(r => r.id === "bps-susenas-2024");
  return `<h1>Dompet Keluarga</h1><p style="margin-bottom:24px;color:var(--color-text-muted)">Selamat datang! Kelola anggaran rumah tangga dengan rapi, mudah, dan jujur.</p><div class="kpi-grid">${kpiCard("Pemasukan bulan ini", incomeNov, "income")}${kpiCard("Pengeluaran bulan ini", expenseNov, "expense")}${kpiCard("Tabungan bulan ini", savingNov, "tabungan")}${kpiCard("Sisa anggaran", remainder, "remainder")}</div><div style="display:grid;gap:24px;grid-template-columns:repeat(auto-fit,minmax(320px,1fr))"><div class="chart-card"><div class="chart-card-header"><h2 class="chart-card-title">Pengeluaran per kategori <span style="font-weight:400;font-size:.875rem;color:var(--color-text-muted)">November 2026</span></h2></div><div class="chart-card-body">${donutChart(donutItems)}</div></div><div class="chart-card"><div class="chart-card-header"><h2 class="chart-card-title">Pengeluaran 5 bulan terakhir</h2></div><div class="chart-card-body">${barChart(barItems, "var(--color-coral)")}</div></div></div><h2 style="margin:32px 0 16px">Kategori Anggaran</h2><div style="display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">${SITE_DATA.categories.map(c => catCard(c, expByCat[c.id] || 0, state.budgets[c.id] || 0)).join("")}</div><div class="card" style="margin-top:24px"><div class="card-title">Acuan nasional (BPS)</div><div class="card-body"><div class="stat-list"><div class="stat-item"><span class="stat-label">Total per kapita</span><span class="stat-value">${formatRupiah(bps?.value || 1500556)}</span></div><div class="stat-item"><span class="stat-label">Makanan (${bps?.details?.foodPercent || 50.10}%)</span><span class="stat-value">${formatRupiah(bps?.details?.food || 751789)}</span></div><div class="stat-item"><span class="stat-label">Bukan makanan (${bps?.details?.nonFoodPercent || 49.90}%)</span><span class="stat-value">${formatRupiah(bps?.details?.nonFood || 748767)}</span></div></div><p style="margin-top:12px;font-size:.8125rem;color:var(--color-text-muted)">Sumber: Susenas Maret 2024. <a href="#sources" class="nav-link">Lihat halaman sumber</a></p></div></div><div class="card" style="margin-top:24px"><div class="card-title">Transaksi terbaru</div><div class="table-wrapper"><table class="table"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Jenis</th><th class="numeric">Jumlah</th></tr></thead><tbody>${recent.map(t => `<tr><td>${escapeHtml(t.date)}</td><td>${escapeHtml(t.note)}</td><td>${t.category ? `<span class="category-badge category-${t.category}">${escapeHtml(catById[t.category]?.name || t.category)}</span>` : "-"}</td><td>${t.kind === "income" ? '<span class="badge badge-green">Pemasukan</span>' : '<span class="badge badge-coral">Pengeluaran</span>'}</td><td class="numeric" style="color:${t.kind === "income" ? "var(--color-green)" : "var(--color-coral)"}">${t.kind === "income" ? "+" : "-"}${formatRupiah(t.amount)}</td></tr>`).join("")}</tbody></table></div></div>`;
}

function renderPlanner(state) {
  const income = state.income || 0;
  const budgets = state.budgets || {};
  const expByCat = expenseByCat(filterNov(state.transactions));
  const totalBudget = catIds.reduce((a, id) => a + (budgets[id] || 0), 0);
  const remainder = income - totalBudget;
  const needPlanned = needCats.reduce((a, id) => a + (budgets[id] || 0), 0);
  const wantPlanned = wantCats.reduce((a, id) => a + (budgets[id] || 0), 0);
  const savePlanned = saveCats.reduce((a, id) => a + (budgets[id] || 0), 0);
  const needTarget = income * 0.5, wantTarget = income * 0.3, saveTarget = income * 0.2;
  const needActual = needCats.reduce((a, id) => a + (expByCat[id] || 0), 0);
  const wantActual = wantCats.reduce((a, id) => a + (expByCat[id] || 0), 0);
  const saveActual = saveCats.reduce((a, id) => a + (expByCat[id] || 0), 0);
  const statusBadge = (catId) => {
    const b = budgets[catId] || 0, a = expByCat[catId] || 0;
    if (!b) return `<span class="badge badge-slate" id="status-${catId}">Belum diatur</span>`;
    if (a > b) return `<span class="badge badge-coral" id="status-${catId}">Melebihi anggaran</span>`;
    if (a >= b * 0.9) return `<span class="badge badge-amber" id="status-${catId}">Pas</span>`;
    return `<span class="badge badge-green" id="status-${catId}">Hemat</span>`;
  };
  const catInputs = SITE_DATA.categories.map(c => `<div class="form-group"><label class="form-label" for="budget-${c.id}">${escapeHtml(c.name)}</label><div style="display:flex;gap:12px;align-items:center"><input type="number" class="input input-numeric" id="budget-${c.id}" min="0" step="10000" value="${budgets[c.id] || ""}" placeholder="0" style="flex:1"><input type="range" class="input-range" data-budget-range="${c.id}" min="0" max="${income || 10000000}" step="100000" value="${budgets[c.id] || 0}" style="flex:1;max-width:200px"></div>${statusBadge(c.id)}</div>`).join("");
  const catOptions = SITE_DATA.categories.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("");
  return `<h1>Perencana Anggaran</h1><form id="planner-form" class="perencana-form"><h2 style="margin-bottom:16px">Pemasukan & Anggaran per Kategori</h2><div class="form-group"><label class="form-label" for="income-input">Pemasukan bulanan <span class="required">*</span></label><input type="number" class="input input-numeric" id="income-input" min="0" step="100000" value="${income}" required></div>${catInputs}<div style="margin-top:24px;padding:16px;background:var(--color-surface-elevated);border:1px solid var(--color-border);border-radius:var(--radius-lg)"><h3 style="margin-bottom:12px">Ringkasan Langsung</h3><div class="stat-list"><div class="stat-item"><span class="stat-label">Total pemasukan</span><span class="stat-value" id="total-income-display">${formatRupiah(income)}</span></div><div class="stat-item"><span class="stat-label">Total anggaran</span><span class="stat-value" id="total-budget">${formatRupiah(totalBudget)}</span></div><div class="stat-item"><span class="stat-label">Sisa</span><span class="stat-value" id="total-remainder" style="color:${remainder >= 0 ? "var(--color-green)" : "var(--color-coral)"}">${formatRupiah(remainder)}</span><span class="badge" id="remainder-badge" style="margin-left:8px">${remainder >= 0 ? "Surplus" : "Defisit"}</span></div></div></div><h2 style="margin:32px 0 16px">Perbandingan 50 / 30 / 20</h2><div class="card"><div class="card-body"><div class="stat-list"><div class="stat-item"><span class="stat-label">Kebutuhan (50%) target</span><span class="stat-value">${formatRupiah(needTarget)}</span></div><div class="stat-item"><span class="stat-label">Kebutuhan direncanakan</span><span class="stat-value">${formatRupiah(needPlanned)}</span></div><div class="stat-item"><span class="stat-label">Kebutuhan realisasi Nov</span><span class="stat-value">${formatRupiah(needActual)}</span></div><div class="stat-item"><span class="stat-label">Keinginan (30%) target</span><span class="stat-value">${formatRupiah(wantTarget)}</span></div><div class="stat-item"><span class="stat-label">Keinginan direncanakan</span><span class="stat-value">${formatRupiah(wantPlanned)}</span></div><div class="stat-item"><span class="stat-label">Keinginan realisasi Nov</span><span class="stat-value">${formatRupiah(wantActual)}</span></div><div class="stat-item"><span class="stat-label">Tabungan (20%) target</span><span class="stat-value">${formatRupiah(saveTarget)}</span></div><div class="stat-item"><span class="stat-label">Tabungan direncanakan</span><span class="stat-value">${formatRupiah(savePlanned)}</span></div><div class="stat-item"><span class="stat-label">Tabungan realisasi Nov</span><span class="stat-value">${formatRupiah(saveActual)}</span></div></div><p style="margin-top:12px;font-size:.8125rem;color:var(--color-text-muted)">Kebutuhan: hunian, makanan, transportasi, pendidikan, kesehatan, utilitas. Keinginan: hiburan. Tabungan: tabungan.</p></div></div><div style="margin-top:24px;display:flex;gap:12px"><button type="submit" class="btn btn-primary">Simpan anggaran</button><span class="form-hint" style="align-self:center">Menyimpan rencana di browser saja (localStorage).</span></div></form>`;
}

function renderTransactions(state) {
  const { filterCategory = "all", filterMonth = "all" } = state;
  let txs = [...state.transactions];
  if (filterCategory !== "all") txs = txs.filter(t => t.category === filterCategory);
  if (filterMonth !== "all") txs = txs.filter(t => monthKey(t.date) === filterMonth);
  txs.sort((a, b) => b.date.localeCompare(a.date));
  const incomeTotal = txs.filter(t => t.kind === "income").reduce((a, t) => a + t.amount, 0);
  const expenseTotal = txs.filter(t => t.kind === "expense").reduce((a, t) => a + t.amount, 0);
  const catOpts = SITE_DATA.categories.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("");
  const monthOpts = `<option value="all">Semua bulan</option><option value="2026-11">November 2026</option><option value="2026-10">Oktober 2026</option>`;
  return `<h1>Transaksi</h1><div class="transaksi-toolbar"><div class="form-group" style="flex:1;min-width:200px"><label class="form-label" for="filter-category">Kategori</label><select class="select" id="filter-category"><option value="all">Semua kategori</option>${catOpts}</select></div><div class="form-group" style="flex:1;min-width:180px"><label class="form-label" for="filter-month">Bulan</label><select class="select" id="filter-month">${monthOpts}</select></div></div><form id="tx-form" class="card" style="margin-bottom:24px"><div class="card-body"><h2 style="margin-bottom:16px">Tambah / Edit Transaksi</h2><input type="hidden" id="tx-id"><div style="display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"><div class="form-group"><label class="form-label" for="tx-date">Tanggal <span class="required">*</span></label><input type="date" class="input" id="tx-date" required></div><div class="form-group"><label class="form-label" for="tx-kind">Jenis <span class="required">*</span></label><select class="select" id="tx-kind" required><option value="income">Pemasukan</option><option value="expense">Pengeluaran</option></select></div><div class="form-group"><label class="form-label" for="tx-category">Kategori <span class="required">*</span></label><select class="select" id="tx-category" required><option value="">Pilih kategori</option>${catOpts}</select></div><div class="form-group"><label class="form-label" for="tx-amount">Jumlah <span class="required">*</span></label><input type="number" class="input input-numeric" id="tx-amount" min="0" step="1000" required placeholder="Contoh: 50000"></div><div class="form-group" style="grid-column:1/-1"><label class="form-label" for="tx-note">Keterangan</label><input type="text" class="input" id="tx-note" placeholder="Catatan singkat"></div></div><div style="margin-top:16px"><button type="submit" class="btn btn-primary">Tambah transaksi</button></div></div></form><div class="transaksi-table-container"><table class="table" id="tx-table"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Jenis</th><th class="numeric">Jumlah</th><th>Aksi</th></tr></thead><tbody>${txs.map(t => `<tr><td>${escapeHtml(t.date)}</td><td>${escapeHtml(t.note)}</td><td>${t.category ? `<span class="category-badge category-${t.category}">${escapeHtml(catById[t.category]?.name || t.category)}</span>` : "-"}</td><td>${t.kind === "income" ? '<span class="badge badge-green">Pemasukan</span>' : '<span class="badge badge-coral">Pengeluaran</span>'}</td><td class="numeric" style="color:${t.kind === "income" ? "var(--color-green)" : "var(--color-coral)"}">${t.kind === "income" ? "+" : "-"}${formatRupiah(t.amount)}</td><td><button type="button" class="btn btn-ghost btn-sm" data-action="edit-tx" data-id="${escapeHtml(t.id)}">Edit</button><button type="button" class="btn btn-ghost btn-sm btn-danger" data-action="delete-tx" data-id="${escapeHtml(t.id)}">Hapus</button></td></tr>`).join("")}</tbody></table></div><div style="margin-top:16px;display:flex;gap:24px;font-weight:600;font-family:var(--font-mono)"><span>Total pemasukan: <span id="filter-income-total" style="color:var(--color-green)">${formatRupiah(incomeTotal)}</span></span><span>Total pengeluaran: <span id="filter-expense-total" style="color:var(--color-coral)">${formatRupiah(expenseTotal)}</span></span></div>`;
}

function renderCategory(state, categoryId) {
  const cat = catById[categoryId];
  if (!cat) return `<h1>Kategori tidak ditemukan</h1><p>Kategori dengan ID ${escapeHtml(categoryId)} tidak ada.</p><a href="#dashboard">Kembali ke dashboard</a>`;
  const budgets = state.budgets || {};
  const planned = budgets[categoryId] || 0;
  const novTxs = filterNov(state.transactions);
  const octTxs = state.transactions.filter(t => t.date.startsWith("2026-10"));
  const expByCatNov = expenseByCat(novTxs);
  const expByCatOct = expenseByCat(octTxs);
  const actualNov = expByCatNov[categoryId] || 0;
  const actualOct = expByCatOct[categoryId] || 0;
  const pct = planned ? Math.min(100, Math.round(actualNov / planned * 100)) : 0;
  let badgeText = "Hemat", badgeClass = "badge-green";
  if (actualNov > planned) { badgeText = "Melebihi anggaran"; badgeClass = "badge-coral"; }
  else if (pct >= 90) { badgeText = "Pas"; badgeClass = "badge-amber"; }
  const barItems = [
    { label: "Oktober 2026", value: actualOct },
    { label: "November 2026", value: actualNov },
    { label: "Anggaran", value: planned }
  ];
  const tipsHtml = cat.tips.map(t => `<li>${escapeHtml(t)}</li>`).join("");
  const catTxs = [...state.transactions].filter(t => t.category === categoryId).sort((a, b) => b.date.localeCompare(a.date));
  const rows = catTxs.map(t => `<tr><td>${escapeHtml(t.date)}</td><td>${escapeHtml(t.kind === "income" ? "Pemasukan" : "Pengeluaran")}</td><td>${formatRupiah(t.amount)}</td><td>${escapeHtml(t.note || "")}</td><td><button type="button" class="btn btn-sm" data-action="edit-tx" data-id="${escapeHtml(t.id)}">Edit</button> <button type="button" class="btn btn-sm btn-danger" data-action="delete-tx" data-id="${escapeHtml(t.id)}">Hapus</button></td></tr>`).join("");
  return `<h1>${escapeHtml(cat.name)}</h1><p>${escapeHtml(cat.description)}</p><div class="card" style="margin-bottom:24px"><div class="card-body"><h2 style="margin-bottom:16px">Anggaran vs Realisasi November 2026</h2><div class="stat-list"><div class="stat-item"><span class="stat-label">Anggaran</span><span class="stat-value">${formatRupiah(planned)}</span></div><div class="stat-item"><span class="stat-label">Realisasi</span><span class="stat-value">${formatRupiah(actualNov)}</span></div><div class="stat-item"><span class="stat-label">Terpakai</span><div class="progress" style="width:100%"><div class="progress-fill" style="width:${pct}%;background:${cat.color}"></div></div></div><div class="stat-item"><span class="stat-label">Status</span><span class="badge ${badgeClass}">${badgeText}</span></div></div></div></div><div class="card" style="margin-bottom:24px"><div class="card-body"><h2 style="margin-bottom:16px">Perbandingan Bulanan</h2>${barChart(barItems, cat.color)}</div></div><div class="card" style="margin-bottom:24px"><div class="card-body"><h2 style="margin-bottom:16px">Tips untuk ${escapeHtml(cat.name)}</h2><ul style="margin:0;padding-left:20px">${tipsHtml}</ul></div></div><div class="card"><div class="card-body"><h2 style="margin-bottom:16px">Transaksi ${escapeHtml(cat.name)}</h2><div class="transaksi-table-container"><table class="transaksi-table"><thead><tr><th>Tanggal</th><th>Jenis</th><th>Jumlah</th><th>Keterangan</th><th>Aksi</th></tr></thead><tbody>${rows || `<tr><td colspan="5" style="text-align:center;color:var(--color-text-muted)">Belum ada transaksi</td></tr>`}</tbody></table></div></div></div><p style="margin-top:24px"><a href="#dashboard">← Kembali ke dashboard</a></p>`;
}

function renderGoals(state) {
  const goals = state.goals || [];
  const totalTarget = goals.reduce((a, g) => a + (g.targetAmount || 0), 0);
  const totalSaved = goals.reduce((a, g) => a + (g.savedAmount || 0), 0);
  const cards = goals.map(g => {
    const remaining = g.targetAmount - g.savedAmount;
    const deadline = g.deadline ? new Date(g.deadline + "-01") : null;
    const now = new Date("2026-11-01");
    let monthsLeft = 1;
    if (deadline) {
      monthsLeft = Math.max(1, (deadline.getFullYear() - now.getFullYear()) * 12 + deadline.getMonth() - now.getMonth());
    }
    const monthlyNeeded = Math.ceil(remaining / monthsLeft);
    const pct = g.targetAmount ? Math.min(100, Math.round(g.savedAmount / g.targetAmount * 100)) : 0;
    return `<div class="card goal-card" style="margin-bottom:16px"><div class="card-body"><div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px"><div><strong>${escapeHtml(g.name)}</strong><br><span style="font-size:.875rem;color:var(--color-text-muted)">${escapeHtml(g.purpose)}</span></div><button type="button" class="btn btn-sm btn-danger" data-action="delete-goal" data-id="${escapeHtml(g.id)}">Hapus</button></div><div class="stat-list" style="margin-bottom:12px"><div class="stat-item"><span class="stat-label">Target</span><span class="stat-value">${formatRupiah(g.targetAmount)}</span></div><div class="stat-item"><span class="stat-label">Tersimpan</span><span class="stat-value">${formatRupiah(g.savedAmount)}</span></div><div class="stat-item"><span class="stat-label">Sisa</span><span class="stat-value">${formatRupiah(remaining)}</span></div><div class="stat-item"><span class="stat-label">Bulan tersisa</span><span class="stat-value">${monthsLeft}</span></div><div class="stat-item"><span class="stat-label">Setoran bulanan</span><span class="stat-value">${formatRupiah(monthlyNeeded)}</span></div></div><div class="progress" style="width:100%"><div class="progress-fill" style="width:${pct}%;background:var(--color-green)"></div></div><div style="text-align:right;margin-top:8px;font-size:.8125rem;color:var(--color-text-muted)">${pct}% tercapai</div></div></div>`;
  }).join("");
  const formHtml = `<form id="goal-form" class="card" style="margin-bottom:24px"><div class="card-body"><h2 style="margin-bottom:16px">Tambah Tujuan Baru</h2><div style="display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"><div class="form-group"><label class="form-label" for="goal-name">Nama tujuan <span class="required">*</span></label><input type="text" class="input" id="goal-name" required placeholder="Contoh: Dana Darurat"></div><div class="form-group"><label class="form-label" for="goal-target">Target jumlah <span class="required">*</span></label><input type="number" class="input input-numeric" id="goal-target" min="0" step="100000" required placeholder="Contoh: 10000000"></div><div class="form-group"><label class="form-label" for="goal-deadline">Batas waktu (bulan) <span class="required">*</span></label><input type="month" class="input" id="goal-deadline" required></div><div class="form-group"><label class="form-label" for="goal-saved">Sudah tersimpan</label><input type="number" class="input input-numeric" id="goal-saved" min="0" step="100000" value="0" placeholder="0"></div></div><div style="margin-top:16px"><button type="submit" class="btn btn-primary">Tambah tujuan</button></div></div></form>`;
  return `<h1>Tujuan Tabungan</h1>${formHtml}${cards || `<p style="color:var(--color-text-muted);text-align:center;padding:32px">Belum ada tujuan tabungan. Tambahkan di atas.</p>`}<div style="margin-top:24px;padding:16px;background:var(--color-surface-elevated);border:1px solid var(--color-border);border-radius:var(--radius-lg)"><div class="stat-list" style="margin:0"><div class="stat-item"><span class="stat-label">Total target</span><span class="stat-value">${formatRupiah(totalTarget)}</span></div><div class="stat-item"><span class="stat-label">Total tersimpan</span><span class="stat-value">${formatRupiah(totalSaved)}</span></div><div class="stat-item"><span class="stat-label">Sisa menuju target</span><span class="stat-value">${formatRupiah(totalTarget - totalSaved)}</span></div></div></div>`;
}

function renderCompare(state) {
  const monthly = state.monthly || [];
  const chartItems = monthly.map(m => ({ label: m.month, income: m.income, expenses: m.expenses }));
  let highestExpMonth = "", highestExp = -1;
  let largestSurplusMonth = "", largestSurplus = -1;
  monthly.forEach(m => {
    if (m.expenses > highestExp) { highestExp = m.expenses; highestExpMonth = m.month; }
    const surplus = m.income - m.expenses;
    if (surplus > largestSurplus) { largestSurplus = surplus; largestSurplusMonth = m.month; }
  });
  const rows = monthly.map((m, i) => {
    const diff = m.income - m.expenses;
    let momChange = "—";
    if (i > 0) {
      const prevExp = monthly[i - 1].expenses;
      if (prevExp) momChange = `${prevExp > m.expenses ? "-" : "+"}${Math.abs(Math.round((m.expenses - prevExp) / prevExp * 100))}%`;
    }
    return `<tr><td>${escapeHtml(m.month)}</td><td>${formatRupiah(m.income)}</td><td>${formatRupiah(m.expenses)}</td><td style="color:${diff >= 0 ? "var(--color-green)" : "var(--color-coral)"}">${formatRupiah(diff)}</td><td>${escapeHtml(momChange)}</td></tr>`;
  }).join("");
  return `<h1>Perbandingan Bulanan</h1><div class="card" style="margin-bottom:24px"><div class="card-body"><h2 style="margin-bottom:16px">Pemasukan vs Pengeluaran</h2>${groupedBarChart(chartItems)}</div></div><div class="card" style="margin-bottom:24px"><div class="card-body"><h2 style="margin-bottom:16px">Detail Bulanan</h2><div class="transaksi-table-container"><table class="transaksi-table"><thead><tr><th>Bulan</th><th>Pemasukan</th><th>Pengeluaran</th><th>Selisih</th><th>Perubahan pengeluaran</th></tr></thead><tbody>${rows}</tbody></table></div></div></div><p>Bulan dengan pengeluaran tertinggi: <strong>${escapeHtml(highestExpMonth)}</strong> (${formatRupiah(highestExp)}). Bulan dengan surplus terbesar: <strong>${escapeHtml(largestSurplusMonth)}</strong> (${formatRupiah(largestSurplus)}).</p>`;
}

function renderGuides(state) {
  const guides = SITE_DATA.guides || [];
  const guideCards = guides.map(g => `<a href="#panduan/${g.id}" class="card" style="text-decoration:none;color:inherit;display:block;margin-bottom:16px"><div class="card-body"><div style="display:flex;justify-content:space-between;align-items:flex-start"><strong>${escapeHtml(g.title)}</strong><span class="badge" style="background:var(--color-primary)22;color:var(--color-primary)">${escapeHtml(g.readingTime)}</span></div></div></a>`).join("");
  const extraCards = `<a href="#metodologi" class="card" style="text-decoration:none;color:inherit;display:block;margin-bottom:16px"><div class="card-body"><strong>Metodologi</strong><br><span style="font-size:.875rem;color:var(--color-text-muted)">Cara kerja dan asumsi di balik situs ini</span></div></a><a href="#sumber" class="card" style="text-decoration:none;color:inherit;display:block;margin-bottom:16px"><div class="card-body"><strong>Sumber Data</strong><br><span style="font-size:.875rem;color:var(--color-text-muted)">Referensi resmi dan catatan metodologi</span></div></a><a href="#glosarium" class="card" style="text-decoration:none;color:inherit;display:block;margin-bottom:16px"><div class="card-body"><strong>Glosarium</strong><br><span style="font-size:.875rem;color:var(--color-text-muted)">Istilah keuangan rumah tangga</span></div></a>`;
  return `<h1>Panduan Anggaran</h1><div style="display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(280px,1fr))">${guideCards}${extraCards}</div>`;
}

function renderGuide(state, guideId) {
  const guide = (SITE_DATA.guides || []).find(g => g.id === guideId);
  if (!guide) return `<h1>Panduan tidak ditemukan</h1><p>Panduan dengan ID ${escapeHtml(guideId)} tidak ada.</p><a href="#panduan">Kembali ke daftar panduan</a>`;
  const paragraphs = guide.paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join("");
  const workedExample = guide.id === "guide-50-30-20" ? `<div style="margin-top:24px;padding:16px;background:var(--color-green)15;border:1px solid var(--color-green)40;border-radius:var(--radius-lg)"><strong>Contoh terapan (Rp8.000.000):</strong><div class="stat-list" style="margin-top:12px"><div class="stat-item"><span class="stat-label">Kebutuhan (50%)</span><span class="stat-value">${formatRupiah(4000000)}</span></div><div class="stat-item"><span class="stat-label">Keinginan (30%)</span><span class="stat-value">${formatRupiah(2400000)}</span></div><div class="stat-item"><span class="stat-label">Tabungan/Utang (20%)</span><span class="stat-value">${formatRupiah(1600000)}</span></div></div></div>` : "";
  return `<h1>${escapeHtml(guide.title)} <span class="badge" style="background:var(--color-primary)22;color:var(--color-primary);font-weight:400">${escapeHtml(guide.readingTime)}</span></h1>${paragraphs}${workedExample}<p style="margin-top:24px"><a href="#panduan">← Kembali ke daftar panduan</a></p>`;
}

function renderMethodology(state) {
  const paragraphs = [
    "Angka resmi pada situs ini bersumber dari Badan Pusat Statistik (BPS) dan Keputusan Gubernur DKI Jakarta. Data pengeluaran per kapita diambil dari Susenas Maret 2024 dan Indikator Kesejahteraan Rakyat 2024, serta update Maret 2025. Upah Minimum Provinsi (UMP) DKI Jakarta 2025 mengacu pada Keputusan Gubernur DKI Jakarta Nomor 829 Tahun 2024 yang efektif 1 Januari 2025.",
    "Keluarga contoh yang ditampilkan adalah data ilustratif yang sepenuhnya bisa diedit oleh pengunjung. Semua angka pemasukan, anggaran per kategori, transaksi, dan tujuan tabungan disimpan hanya di localStorage browser pengunjung dan tidak pernah dikirim ke server manapun.",
    "Aturan 50/30/20 yang digunakan di halaman perencana adalah metode perencanaan pribadi populer, bukan data statistik resmi. Proporsi ideal bisa bervariasi tergantung kondisi setiap keluarga. Gunakan sebagai panduan awal dan sesuaikan dengan realita keuangan Anda."
  ];
  return `<h1>Metodologi</h1>${paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join("")}`;
}

function renderSources(state) {
  const sources = SITE_DATA.sources || [];
  const list = sources.map(s => `<li><strong>${escapeHtml(s.publisher)}</strong> — ${escapeHtml(s.title)} (${s.year}) — <a href="https://${escapeHtml(s.url)}" target="_blank" rel="noopener">${escapeHtml(s.url)}</a></li>`).join("");
  const refs = SITE_DATA.references || [];
  const bps2024 = refs.find(r => r.id === "bps-susenas-2024");
  const ump2025 = refs.find(r => r.id === "umpf-dki-2025");
  const bps2025 = refs.find(r => r.id === "bps-maret-2025");
  const refItems = [
    bps2024 && `<li>${escapeHtml(bps2024.source)} — ${escapeHtml(bps2024.sourceNote)} — Total per kapita: ${formatRupiah(bps2024.value)} (${bps2024.period})</li>`,
    ump2025 && `<li>${escapeHtml(ump2025.source)} — ${escapeHtml(ump2025.sourceNote)} — UMP: ${formatRupiah(ump2025.value)} (${ump2025.period})</li>`,
    bps2025 && `<li>${escapeHtml(bps2025.source)} — ${escapeHtml(bps2025.sourceNote)} — Total per kapita: ${formatRupiah(bps2025.value)} (${bps2025.period})</li>`
  ].filter(Boolean).join("");
  return `<h1>Sumber Data</h1><h2 style="margin:24px 0 12px">Daftar Sumber</h2><ul style="padding-left:20px">${list}</ul><h2 style="margin:24px 0 12px">Angka Acuan Resmi</h2><ul style="padding-left:20px">${refItems}</ul>`;
}

function renderGlossary(state) {
  const glossary = SITE_DATA.glossary || [];
  const sorted = [...glossary].sort((a, b) => a.term.localeCompare(b.term, "id"));
  const items = sorted.map(g => `<dt>${escapeHtml(g.term)}</dt><dd>${escapeHtml(g.definition)}</dd>`).join("");
  return `<h1>Glosarium</h1><dl>${items}</dl><p style="margin-top:16px;font-size:.8125rem;color:var(--color-text-muted)">Istilah diurutkan abjad.</p>`;
}

export { formatRupiah, escapeHtml, donutChart, barChart, groupedBarChart, renderDashboard, renderPlanner, renderTransactions, renderCategory, renderGoals, renderCompare, renderGuides, renderGuide, renderMethodology, renderSources, renderGlossary };
