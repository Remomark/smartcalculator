/**
 * Main Application Script for SmartCalculator Hub
 */
document.addEventListener("DOMContentLoaded", () => {
  initActiveNav();
  initGrid();
  initSearch();
  initCategoryPills();
  initFlagshipDemo();
});

// Automatically highlight active navigation link based on current page URL
function initActiveNav() {
  const currentPath = window.location.pathname.split("/").pop() || "index.html";
  const navLinks = document.querySelectorAll(".nav-link");

  // Comprehensive Category Mapping for all SmartCalculator Pages
  const categoryMap = {
    "index.html": "index.html",
    "date-calculator.html": "date-calculator.html",
    "age-calculator.html": "date-calculator.html",
    "time-calculator.html": "date-calculator.html",
    "hours-calculator.html": "date-calculator.html",
    "financial-calculator.html": "financial-calculator.html",
    "percentage-calculator.html": "financial-calculator.html",
    "fitness-calculator.html": "fitness-calculator.html",
    "conversion-calculator.html": "conversion-calculator.html",
    "password-generator.html": "conversion-calculator.html",
    "gpa-calculator.html": "conversion-calculator.html"
  };

  const targetNavFile = categoryMap[currentPath] || currentPath;

  navLinks.forEach(link => {
    const href = link.getAttribute("href");
    const linkPath = href ? href.split("#")[0].split("/").pop() : "";

    if (linkPath === targetNavFile || (targetNavFile === "" && linkPath === "index.html")) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });
}

// Render calculators grid
function initGrid(categoryFilter = "all") {
  const grid = document.getElementById("calculators-grid");
  if (!grid) return;

  const filtered = categoryFilter === "all" 
    ? CALCULATORS 
    : CALCULATORS.filter(c => c.category === categoryFilter);

  grid.innerHTML = filtered.map(c => `
    <a href="${c.url}" class="calc-card">
      <div class="calc-card-icon">${c.icon}</div>
      <h3 class="calc-card-title">${c.name}</h3>
      <p class="calc-card-desc">${c.desc}</p>
      <div class="calc-card-footer">
        <span>${c.categoryName}</span>
        ${c.flagship ? '<span class="badge-flagship">Flagship</span>' : '<span>Open →</span>'}
      </div>
    </a>
  `).join('');

  const countBadge = document.getElementById("calc-count");
  if (countBadge) {
    countBadge.textContent = `Showing ${filtered.length} calculators`;
  }
}

// Category filter pills
function initCategoryPills() {
  const pills = document.querySelectorAll(".pill-btn");
  pills.forEach(btn => {
    btn.addEventListener("click", () => {
      pills.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const cat = btn.getAttribute("data-cat");
      initGrid(cat);
    });
  });
}

// Global Instant Search
function initSearch() {
  const searchInput = document.getElementById("global-search");
  const dropdown = document.getElementById("search-dropdown");
  if (!searchInput || !dropdown) return;

  searchInput.addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    if (!q) {
      dropdown.classList.add("hidden");
      dropdown.innerHTML = "";
      return;
    }

    const matches = CALCULATORS.filter(c => 
      c.name.toLowerCase().includes(q) || 
      c.desc.toLowerCase().includes(q) || 
      c.keywords.some(k => k.toLowerCase().includes(q))
    );

    if (matches.length === 0) {
      dropdown.innerHTML = `<div style="padding: 1rem; color: #64748b; font-size: 0.9rem;">No matching calculators found</div>`;
      dropdown.classList.remove("hidden");
      return;
    }

    dropdown.innerHTML = matches.map(c => `
      <a href="${c.url}" class="search-result-item">
        <span class="search-result-name">${c.icon} ${c.name}</span>
        <span class="search-result-cat">${c.categoryName}</span>
      </a>
    `).join('');

    dropdown.classList.remove("hidden");
  });

  // Close search dropdown on click outside
  document.addEventListener("click", (e) => {
    if (!searchInput.contains(e.target) && !dropdown.contains(e.target)) {
      dropdown.classList.add("hidden");
    }
  });
}

// Flagship Date Demo on Homepage
function initFlagshipDemo() {
  const startInput = document.getElementById("demo-start-date");
  const endInput = document.getElementById("demo-end-date");
  const includeEndToggle = document.getElementById("demo-include-end");
  const deductHolidaysToggle = document.getElementById("demo-deduct-holidays");
  const calcBtn = document.getElementById("demo-calculate-btn");
  const presetBtn = document.getElementById("demo-preset-btn");

  if (!startInput || !endInput) return;

  const today = new Date();
  const future = new Date();
  future.setDate(today.getDate() + 80);

  startInput.value = today.toISOString().split("T")[0];
  endInput.value = future.toISOString().split("T")[0];

  if (typeof SmartDatePicker !== 'undefined') {
    SmartDatePicker.attach(startInput);
    SmartDatePicker.attach(endInput);
  }

  function runCalculation() {
    const sVal = startInput.value;
    const eVal = endInput.value;
    if (!sVal || !eVal) return;

    if (typeof DateEngine === 'undefined') return;

    const res = DateEngine.calculateDiff(sVal, eVal, {
      includeEnd: includeEndToggle.checked,
      deductHolidays: deductHolidaysToggle.checked
    });

    document.getElementById("res-primary-diff").textContent = res.summaryText;
    document.getElementById("res-total-days").textContent = res.totalDays.toLocaleString();
    document.getElementById("res-business-days").textContent = res.businessDays.toLocaleString();
    document.getElementById("res-weekend-days").textContent = res.weekendDays.toLocaleString();
    document.getElementById("res-holidays-count").textContent = res.detectedHolidays.length;

    document.getElementById("res-weeks-days").textContent = `${res.weeks} weeks and ${res.leftoverDaysFromWeeks} days`;
    document.getElementById("res-hours").textContent = res.totalHours.toLocaleString() + ' hrs';
    document.getElementById("res-minutes").textContent = res.totalMinutes.toLocaleString() + ' mins';
    document.getElementById("res-seconds").textContent = res.totalSeconds.toLocaleString() + ' secs';

    const calStartBox = document.getElementById("mini-cal-start");
    const calEndBox = document.getElementById("mini-cal-end");
    if (calStartBox && calEndBox) {
      calStartBox.innerHTML = DateEngine.renderMiniCalendar(sVal, true);
      calEndBox.innerHTML = DateEngine.renderMiniCalendar(eVal, true);
    }
  }

  startInput.addEventListener("input", runCalculation);
  endInput.addEventListener("input", runCalculation);
  includeEndToggle.addEventListener("change", runCalculation);
  deductHolidaysToggle.addEventListener("change", runCalculation);
  if (calcBtn) calcBtn.addEventListener("click", runCalculation);

  if (presetBtn) {
    presetBtn.addEventListener("click", () => {
      const d1 = new Date();
      const d2 = new Date();
      d2.setMonth(d1.getMonth() + 3);
      startInput.value = d1.toISOString().split("T")[0];
      endInput.value = d2.toISOString().split("T")[0];
      runCalculation();
    });
  }

  runCalculation();
}

// Mobile Hamburger Menu Toggle
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('mobileMenuBtn');
  const nav = document.querySelector('.nav-links');
  if (!btn || !nav) return;

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    nav.classList.toggle('mobile-open');
  });

  nav.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => nav.classList.remove('mobile-open'));
  });

  document.addEventListener('click', (e) => {
    if (nav.classList.contains('mobile-open') && !nav.contains(e.target) && !btn.contains(e.target)) {
      nav.classList.remove('mobile-open');
    }
  });
});

// Register & auto-update network-first Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then((reg) => reg.update()).catch(() => {});
  });
}
