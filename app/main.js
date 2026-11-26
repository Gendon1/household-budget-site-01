import { SITE_DATA } from "./data.js";
import {
  formatRupiah,
  renderDashboard,
  renderPlanner,
  renderTransactions,
  renderCategory,
  renderGoals,
  renderCompare,
  renderGuides,
  renderGuide,
  renderMethodology,
  renderSources,
  renderGlossary
} from "./views.js";

const STORAGE_KEY = "dompet-keluarga-v1";
const THEME_KEY = "dompet-keluarga-theme";

let pendingEditTxId = null;

const state = {
  income: 0,
  budgets: {},
  transactions: [],
  goals: [],
  monthly: SITE_DATA.monthlySummaries,
  filterCategory: "all",
  filterMonth: "all"
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state.income = parsed.income ?? SITE_DATA.sampleHousehold.monthlyIncome;
      state.budgets = parsed.budgets ?? { ...SITE_DATA.sampleHousehold.budget };
      state.transactions = parsed.transactions ?? [...SITE_DATA.sampleTransactions];
      state.goals = parsed.goals ?? [...SITE_DATA.savingsGoals];
      state.filterCategory = parsed.filterCategory ?? "all";
      state.filterMonth = parsed.filterMonth ?? "all";
      return;
    }
  } catch {}
  state.income = SITE_DATA.sampleHousehold.monthlyIncome;
  state.budgets = { ...SITE_DATA.sampleHousehold.budget };
  state.transactions = [...SITE_DATA.sampleTransactions];
  state.goals = [...SITE_DATA.savingsGoals];
  state.filterCategory = "all";
  state.filterMonth = "all";
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    income: state.income,
    budgets: state.budgets,
    transactions: state.transactions,
    goals: state.goals,
    filterCategory: state.filterCategory,
    filterMonth: state.filterMonth
  }));
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const btn = document.getElementById("dark-mode-toggle");
  if (btn) btn.setAttribute("aria-pressed", theme === "dark");
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved) {
    applyTheme(saved);
  } else {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(prefersDark ? "dark" : "light");
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
}

function parseRoute() {
  let hash = location.hash.slice(1);
  if (hash.startsWith("/")) hash = hash.slice(1);
  return hash || "dashboard";
}

function getViewName(route) {
  if (route === "dashboard" || route === "") return "Dashboard";
  if (route === "perencana") return "Perencana Anggaran";
  if (route === "transaksi") return "Transaksi";
  if (route === "tujuan") return "Tujuan Tabungan";
  if (route === "banding") return "Perbandingan Bulanan";
  if (route === "panduan") return "Panduan Anggaran";
  if (route.startsWith("panduan/")) return "Panduan";
  if (route === "metodologi") return "Metodologi";
  if (route === "sumber" || route === "sources") return "Sumber Data";
  if (route === "glosarium") return "Glosarium";
  if (route.startsWith("kategori/") || route.startsWith("category/")) return "Kategori";
  return "Dashboard";
}

function getNavRoute(route) {
  if (route === "dashboard" || route === "") return "dashboard";
  if (route === "perencana") return "perencana";
  if (route === "transaksi") return "transaksi";
  if (route === "tujuan") return "tujuan";
  if (route === "banding") return "banding";
  if (route === "panduan" || route.startsWith("panduan/")) return "panduan";
  if (route.startsWith("kategori/") || route.startsWith("category/")) return "dashboard";
  if (route === "metodologi" || route === "sumber" || route === "sources" || route === "glosarium") return "panduan";
  return "dashboard";
}

function updateNav(route) {
  const navRoute = getNavRoute(route);
  document.querySelectorAll(".nav-link").forEach(link => {
    const match = link.getAttribute("data-route") === navRoute;
    link.setAttribute("aria-current", match ? "page" : "false");
  });
}

function render(route, isInitialLoad = false) {
  const app = document.getElementById("app");
  let html = "";

  if (route === "dashboard" || route === "") {
    html = renderDashboard(state);
  } else if (route === "perencana") {
    html = renderPlanner(state);
  } else if (route === "transaksi") {
    html = renderTransactions(state);
  } else if (route.startsWith("kategori/") || route.startsWith("category/")) {
    const catId = route.split("/")[1];
    html = renderCategory(state, catId);
  } else if (route === "tujuan") {
    html = renderGoals(state);
  } else if (route === "banding") {
    html = renderCompare(state);
  } else if (route === "panduan") {
    html = renderGuides(state);
  } else if (route.startsWith("panduan/")) {
    const guideId = route.split("/")[1];
    html = renderGuide(state, guideId);
  } else if (route === "metodologi") {
    html = renderMethodology(state);
  } else if (route === "sumber" || route === "sources") {
    html = renderSources(state);
  } else if (route === "glosarium") {
    html = renderGlossary(state);
  } else {
    html = renderDashboard(state);
  }

  app.innerHTML = html;
  document.title = `${getViewName(route)} - Dompet Keluarga`;
  updateNav(route);

  if (!isInitialLoad) {
    const h1 = app.querySelector("h1");
    if (h1) {
      h1.setAttribute("tabindex", "-1");
      h1.focus();
    }
  }

  bindView(route);
}

function bindView(route) {
  bindForms();
  bindFilters();

  if (route === "transaksi") {
    const catSel = document.getElementById("filter-category");
    const monthSel = document.getElementById("filter-month");
    if (catSel) catSel.value = state.filterCategory;
    if (monthSel) monthSel.value = state.filterMonth;

    if (pendingEditTxId) {
      const tx = state.transactions.find(t => t.id === pendingEditTxId);
      if (tx) fillTxForm(tx);
      pendingEditTxId = null;
    }
  }

  if (route === "perencana") bindPlannerLive();
}

function bindForms() {
  const plannerForm = document.getElementById("planner-form");
  if (plannerForm) {
    plannerForm.addEventListener("submit", e => {
      e.preventDefault();
      const incomeInput = document.getElementById("income-input");
      state.income = Number(incomeInput.value) || 0;
      SITE_DATA.categories.forEach(c => {
        const input = document.getElementById(`budget-${c.id}`);
        if (input) state.budgets[c.id] = Number(input.value) || 0;
      });
      saveState();
      const btn = plannerForm.querySelector('button[type="submit"]');
      const original = btn.textContent;
      btn.textContent = "Tersimpan";
      setTimeout(() => btn.textContent = original, 2000);
    });
  }

  const txForm = document.getElementById("tx-form");
  if (txForm) {
    txForm.addEventListener("submit", e => {
      e.preventDefault();
      const id = document.getElementById("tx-id").value;
      const date = document.getElementById("tx-date").value;
      const kind = document.getElementById("tx-kind").value;
      const amount = Number(document.getElementById("tx-amount").value);
      const note = document.getElementById("tx-note").value;
      const category = kind === "income" ? null : document.getElementById("tx-category").value || null;

      if (id) {
        const idx = state.transactions.findIndex(t => t.id === id);
        if (idx >= 0) {
          state.transactions[idx] = { ...state.transactions[idx], date, kind, category, amount, note };
        }
      } else {
        state.transactions.unshift({
          id: `txn-${Date.now()}`,
          date, kind, category, amount, note, isExample: false
        });
      }
      saveState();
      resetTxForm();
      render(parseRoute());
    });

    const kindSel = document.getElementById("tx-kind");
    const catSel = document.getElementById("tx-category");
    if (kindSel && catSel) {
      kindSel.addEventListener("change", () => {
        if (kindSel.value === "income") {
          catSel.removeAttribute("required");
          catSel.value = "";
        } else {
          catSel.setAttribute("required", "");
        }
      });
    }
  }

  const goalForm = document.getElementById("goal-form");
  if (goalForm) {
    goalForm.addEventListener("submit", e => {
      e.preventDefault();
      const name = document.getElementById("goal-name").value;
      const targetAmount = Number(document.getElementById("goal-target").value);
      const deadline = document.getElementById("goal-deadline").value;
      const savedAmount = Number(document.getElementById("goal-saved").value) || 0;
      state.goals.push({
        id: `goal-${Date.now()}`,
        name, targetAmount, savedAmount, deadline, purpose: ""
      });
      saveState();
      goalForm.reset();
      render(parseRoute());
    });
  }
}

function bindFilters() {
  const catSel = document.getElementById("filter-category");
  const monthSel = document.getElementById("filter-month");
  if (catSel) {
    catSel.addEventListener("change", () => {
      state.filterCategory = catSel.value;
      saveState();
      render("transaksi");
    });
  }
  if (monthSel) {
    monthSel.addEventListener("change", () => {
      state.filterMonth = monthSel.value;
      saveState();
      render("transaksi");
    });
  }
}

function bindPlannerLive() {
  const incomeInput = document.getElementById("income-input");
  if (incomeInput) {
    incomeInput.addEventListener("input", () => {
      state.income = Number(incomeInput.value) || 0;
      updatePlannerSummary();
      saveState();
    });
  }

  SITE_DATA.categories.forEach(c => {
    const numInput = document.getElementById(`budget-${c.id}`);
    const rangeInput = document.querySelector(`[data-budget-range="${c.id}"]`);
    if (numInput) {
      numInput.addEventListener("input", () => {
        const val = Number(numInput.value) || 0;
        state.budgets[c.id] = val;
        if (rangeInput) rangeInput.value = val;
        updatePlannerSummary();
        saveState();
      });
    }
    if (rangeInput) {
      rangeInput.addEventListener("input", () => {
        const val = Number(rangeInput.value) || 0;
        state.budgets[c.id] = val;
        if (numInput) numInput.value = val;
        updatePlannerSummary();
        saveState();
      });
      if (incomeInput) rangeInput.max = state.income || 10000000;
    }
  });

  updateCategoryStatuses();
}

function updatePlannerSummary() {
  const totalBudget = Object.values(state.budgets).reduce((a, b) => a + b, 0);
  const remainder = state.income - totalBudget;
  const totalIncomeEl = document.getElementById("total-income-display");
  const totalBudgetEl = document.getElementById("total-budget");
  const totalRemainderEl = document.getElementById("total-remainder");
  const remainderBadge = document.getElementById("remainder-badge");
  if (totalIncomeEl) totalIncomeEl.textContent = formatRupiah(state.income);
  if (totalBudgetEl) totalBudgetEl.textContent = formatRupiah(totalBudget);
  if (totalRemainderEl) {
    totalRemainderEl.textContent = formatRupiah(remainder);
    totalRemainderEl.style.color = remainder >= 0 ? "var(--color-green)" : "var(--color-coral)";
  }
  if (remainderBadge) {
    remainderBadge.textContent = remainder >= 0 ? "Surplus" : "Defisit";
    remainderBadge.className = "badge " + (remainder >= 0 ? "badge-green" : "badge-coral");
  }
}

function updateCategoryStatuses() {
  const novTxs = state.transactions.filter(t => t.date.startsWith("2026-11") && t.kind === "expense");
  const expByCat = {};
  for (const t of novTxs) if (t.category) expByCat[t.category] = (expByCat[t.category] || 0) + t.amount;

  SITE_DATA.categories.forEach(c => {
    const badge = document.getElementById(`status-${c.id}`);
    if (!badge) return;
    const planned = state.budgets[c.id] || 0;
    const actual = expByCat[c.id] || 0;
    if (!planned) {
      badge.textContent = "Belum diatur";
      badge.className = "badge badge-slate";
    } else if (actual > planned) {
      badge.textContent = "Melebihi anggaran";
      badge.className = "badge badge-coral";
    } else if (actual >= planned * 0.9) {
      badge.textContent = "Pas";
      badge.className = "badge badge-amber";
    } else {
      badge.textContent = "Hemat";
      badge.className = "badge badge-green";
    }
  });
}

function fillTxForm(tx) {
  document.getElementById("tx-id").value = tx.id;
  document.getElementById("tx-date").value = tx.date;
  document.getElementById("tx-kind").value = tx.kind;
  document.getElementById("tx-category").value = tx.category || "";
  document.getElementById("tx-amount").value = tx.amount;
  document.getElementById("tx-note").value = tx.note || "";
  const kindSel = document.getElementById("tx-kind");
  const catSel = document.getElementById("tx-category");
  if (tx.kind === "income") {
    catSel.removeAttribute("required");
  } else {
    catSel.setAttribute("required", "");
  }
  const btn = document.querySelector("#tx-form button[type='submit']");
  if (btn) btn.textContent = "Simpan perubahan";
  const form = document.getElementById("tx-form");
  if (form) form.scrollIntoView({ behavior: "smooth" });
}

function resetTxForm() {
  document.getElementById("tx-id").value = "";
  document.getElementById("tx-date").value = "2026-11-26";
  document.getElementById("tx-kind").value = "expense";
  document.getElementById("tx-category").value = "";
  document.getElementById("tx-amount").value = "";
  document.getElementById("tx-note").value = "";
  const catSel = document.getElementById("tx-category");
  catSel.setAttribute("required", "");
  const btn = document.querySelector("#tx-form button[type='submit']");
  if (btn) btn.textContent = "Tambah transaksi";
}

function handleAppClick(e) {
  const target = e.target.closest("[data-action]");
  if (!target) return;
  const action = target.getAttribute("data-action");
  const id = target.getAttribute("data-id");
  const route = parseRoute();

  if (action === "edit-tx") {
    const tx = state.transactions.find(t => t.id === id);
    if (!tx) return;
    if (route !== "transaksi") {
      pendingEditTxId = id;
      location.hash = "#/transaksi";
    } else {
      fillTxForm(tx);
    }
  } else if (action === "delete-tx") {
    if (confirm("Hapus transaksi ini?")) {
      state.transactions = state.transactions.filter(t => t.id !== id);
      saveState();
      render(parseRoute());
    }
  } else if (action === "delete-goal") {
    if (confirm("Hapus tujuan ini?")) {
      state.goals = state.goals.filter(g => g.id !== id);
      saveState();
      render(parseRoute());
    }
  }
}

function init() {
  initTheme();
  loadState();

  const toggleBtn = document.getElementById("dark-mode-toggle");
  if (toggleBtn) toggleBtn.addEventListener("click", toggleTheme);

  window.addEventListener("hashchange", () => render(parseRoute()));
  document.getElementById("app").addEventListener("click", handleAppClick);

  render(parseRoute(), true);
}

init();