/**
 * High-Precision In-Browser Date Engine
 * 0.001ms computational speed for calendar differences, working days, and holidays
 */
class DateEngine {
  /**
   * Calculate full breakdown between two dates
   * @param {Date|string} startDateInput 
   * @param {Date|string} endDateInput 
   * @param {Object} options { includeEnd: boolean, deductHolidays: boolean }
   */
  static calculateDiff(startDateInput, endDateInput, options = { includeEnd: false, deductHolidays: true }) {
    let start = new Date(startDateInput);
    let end = new Date(endDateInput);

    // Normalize to midnight UTC/local
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    const isReversed = start > end;
    if (isReversed) {
      const temp = start;
      start = end;
      end = temp;
    }

    // Time difference in milliseconds
    let diffMs = end.getTime() - start.getTime();
    if (options.includeEnd) {
      diffMs += 86400000; // Add 24h for inclusive end
    }

    const totalDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
    const totalHours = totalDays * 24;
    const totalMinutes = totalHours * 60;
    const totalSeconds = totalMinutes * 60;

    // Weeks and leftover days
    const weeks = Math.floor(totalDays / 7);
    const leftoverDaysFromWeeks = totalDays % 7;

    // Calendar Months & Days breakdown (Exact calendar math)
    const calBreakdown = this.getMonthsAndDays(start, end, options.includeEnd);

    // Loop through days for Business vs Weekend & Holidays
    let businessDays = 0;
    let weekendDays = 0;
    const detectedHolidays = [];

    const curr = new Date(start);
    const stopLimit = options.includeEnd ? totalDays : totalDays;

    for (let i = 0; i < stopLimit; i++) {
      const dayOfWeek = curr.getDay(); // 0 = Sun, 6 = Sat
      const isWeekend = (dayOfWeek === 0 || dayOfWeek === 6);
      const holiday = typeof getHoliday === 'function' ? getHoliday(curr) : null;

      if (isWeekend) {
        weekendDays++;
      } else {
        if (holiday && options.deductHolidays) {
          detectedHolidays.push({ ...holiday });
        } else {
          businessDays++;
        }
      }

      // Next day
      curr.setDate(curr.getDate() + 1);
    }

    return {
      isReversed,
      totalDays,
      totalHours,
      totalMinutes,
      totalSeconds,
      weeks,
      leftoverDaysFromWeeks,
      months: calBreakdown.months,
      days: calBreakdown.days,
      years: calBreakdown.years,
      businessDays,
      weekendDays,
      detectedHolidays,
      summaryText: `${calBreakdown.years > 0 ? calBreakdown.years + ' year(s), ' : ''}${calBreakdown.months} month(s) and ${calBreakdown.days} day(s)`
    };
  }

  /**
   * Calendar Year/Month/Day calculation matching official civil date logic
   */
  static getMonthsAndDays(startDate, endDate, includeEnd = false) {
    let d1 = new Date(startDate);
    let d2 = new Date(endDate);
    if (includeEnd) {
      d2.setDate(d2.getDate() + 1);
    }

    let years = d2.getFullYear() - d1.getFullYear();
    let months = d2.getMonth() - d1.getMonth();
    let days = d2.getDate() - d1.getDate();

    if (days < 0) {
      months -= 1;
      // Get days in previous month
      const prevMonthLastDay = new Date(d2.getFullYear(), d2.getMonth(), 0).getDate();
      days += prevMonthLastDay;
    }

    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const totalMonths = years * 12 + months;

    return {
      years,
      months: totalMonths,
      days
    };
  }

  /**
   * Add or subtract days to a date
   */
  static addDays(baseDate, daysCount) {
    const d = new Date(baseDate);
    d.setDate(d.getDate() + parseInt(daysCount, 10));
    return d;
  }

  /**
   * Render side-by-side mini calendar HTML
   */
  static renderMiniCalendar(targetDate, highlightDay = true) {
    const d = new Date(targetDate);
    const year = d.getFullYear();
    const month = d.getMonth();
    const activeDay = d.getDate();

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const firstDayIndex = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();

    let html = `
      <div class="mini-cal-header">${monthNames[month]} ${year}</div>
      <div class="mini-cal-grid">
        <span class="mini-cal-head">S</span>
        <span class="mini-cal-head">M</span>
        <span class="mini-cal-head">T</span>
        <span class="mini-cal-head">W</span>
        <span class="mini-cal-head">T</span>
        <span class="mini-cal-head">F</span>
        <span class="mini-cal-head">S</span>
    `;

    // Blank cells before month starts
    for (let i = 0; i < firstDayIndex; i++) {
      html += `<span class="mini-cal-day"></span>`;
    }

    // Days
    for (let day = 1; day <= lastDate; day++) {
      const currDayOfWeek = (firstDayIndex + day - 1) % 7;
      const isWeekend = (currDayOfWeek === 0 || currDayOfWeek === 6);
      const isTarget = (highlightDay && day === activeDay);

      let classes = ['mini-cal-day'];
      if (isWeekend) classes.push('weekend');
      if (isTarget) classes.push('target');

      html += `<span class="${classes.join(' ')}">${day}</span>`;
    }

    html += `</div>`;
    return html;
  }
}

/**
 * SmartDatePicker Component
 * Synchronized Month Dropdown, Day Dropdown, Year Input & Calendar Picker
 * Matching Calculator.net high-productivity layout with 0ms client-side sync.
 */
class SmartDatePicker {
  static MONTHS = [
    { num: '01', name: 'Jan', days: 31 },
    { num: '02', name: 'Feb', days: 28 },
    { num: '03', name: 'Mar', days: 31 },
    { num: '04', name: 'Apr', days: 30 },
    { num: '05', name: 'May', days: 31 },
    { num: '06', name: 'Jun', days: 30 },
    { num: '07', name: 'Jul', days: 31 },
    { num: '08', name: 'Aug', days: 31 },
    { num: '09', name: 'Sep', days: 30 },
    { num: '10', name: 'Oct', days: 31 },
    { num: '11', name: 'Nov', days: 30 },
    { num: '12', name: 'Dec', days: 31 }
  ];

  static isLeapYear(year) {
    return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
  }

  static getDaysInMonth(year, monthNum) {
    const m = parseInt(monthNum, 10);
    if (m === 2) {
      return this.isLeapYear(year) ? 29 : 28;
    }
    const monthDef = this.MONTHS[m - 1];
    return monthDef ? monthDef.days : 31;
  }

  /**
   * Attach smart dropdowns + calendar picker to a date input
   * @param {string|HTMLInputElement} inputOrId
   */
  static attach(inputOrId) {
    const input = typeof inputOrId === 'string' ? document.getElementById(inputOrId) : inputOrId;
    if (!input || input.dataset.sdpAttached === 'true') return input;
    input.dataset.sdpAttached = 'true';

    // Parse initial date
    let currentVal = input.value;
    if (!currentVal) {
      const today = new Date();
      const y = today.getFullYear();
      const m = String(today.getMonth() + 1).padStart(2, '0');
      const d = String(today.getDate()).padStart(2, '0');
      currentVal = `${y}-${m}-${d}`;
      input.value = currentVal;
    }

    const parts = currentVal.split('-');
    let curYear = parseInt(parts[0], 10) || new Date().getFullYear();
    let curMonth = parts[1] || '01';
    let curDay = parseInt(parts[2], 10) || 1;

    // Container
    const container = document.createElement('div');
    container.className = 'sdp-container';

    // 1. Month dropdown
    const monthSelect = document.createElement('select');
    monthSelect.className = 'sdp-select sdp-month';
    monthSelect.setAttribute('aria-label', 'Month');
    this.MONTHS.forEach(m => {
      const opt = document.createElement('option');
      opt.value = m.num;
      opt.textContent = m.name;
      if (m.num === curMonth) opt.selected = true;
      monthSelect.appendChild(opt);
    });

    // 2. Day dropdown
    const daySelect = document.createElement('select');
    daySelect.className = 'sdp-select sdp-day';
    daySelect.setAttribute('aria-label', 'Day');

    const updateDayOptions = () => {
      const maxDays = SmartDatePicker.getDaysInMonth(curYear, curMonth);
      const chosenDay = parseInt(daySelect.value, 10) || curDay;
      daySelect.innerHTML = '';
      for (let d = 1; d <= maxDays; d++) {
        const opt = document.createElement('option');
        opt.value = String(d).padStart(2, '0');
        opt.textContent = d;
        if (d === chosenDay || (chosenDay > maxDays && d === maxDays)) {
          opt.selected = true;
        }
        daySelect.appendChild(opt);
      }
    };
    updateDayOptions();
    daySelect.value = String(curDay).padStart(2, '0');

    // 3. Year input box
    const yearInput = document.createElement('input');
    yearInput.type = 'number';
    yearInput.className = 'sdp-input sdp-year';
    yearInput.min = '1900';
    yearInput.max = '2150';
    yearInput.value = curYear;
    yearInput.setAttribute('aria-label', 'Year');

    // 4. Calendar Trigger Button with Calculator.net visual style
    const calWrapper = document.createElement('div');
    calWrapper.className = 'sdp-cal-wrapper';

    const calBtn = document.createElement('button');
    calBtn.type = 'button';
    calBtn.className = 'sdp-cal-btn';
    calBtn.setAttribute('title', 'Select from Calendar');
    calBtn.setAttribute('aria-label', 'Open Calendar');
    calBtn.innerHTML = `
      <svg class="sdp-cal-icon" viewBox="0 0 24 24" width="20" height="20" fill="none">
        <rect x="2.5" y="4" width="19" height="17" rx="2" fill="#ffffff" stroke="#2563eb" stroke-width="1.8"/>
        <rect x="2.5" y="4" width="19" height="5" rx="1" fill="#2563eb"/>
        <line x1="7" y1="2" x2="7" y2="5" stroke="#1d4ed8" stroke-width="2" stroke-linecap="round"/>
        <line x1="17" y1="2" x2="17" y2="5" stroke="#1d4ed8" stroke-width="2" stroke-linecap="round"/>
        <!-- Calendar mini-grid -->
        <rect x="5.5" y="11" width="2.5" height="2" fill="#94a3b8"/>
        <rect x="10.5" y="11" width="2.5" height="2" fill="#94a3b8"/>
        <rect x="15.5" y="11" width="3" height="2.5" fill="#ef4444" stroke="#dc2626" stroke-width="0.5"/>
        <rect x="5.5" y="15" width="2.5" height="2" fill="#94a3b8"/>
        <rect x="10.5" y="15" width="2.5" height="2" fill="#94a3b8"/>
        <rect x="15.5" y="15" width="2.5" height="2" fill="#94a3b8"/>
      </svg>
    `;

    calWrapper.appendChild(calBtn);

    // Assembly
    container.appendChild(monthSelect);
    container.appendChild(daySelect);
    container.appendChild(yearInput);
    container.appendChild(calWrapper);

    // Synchronization Flags
    let isInternalUpdate = false;

    // Sync from Dropdowns/Inputs -> Native Input
    const syncToNative = () => {
      if (isInternalUpdate) return;
      isInternalUpdate = true;

      curMonth = monthSelect.value;
      curYear = parseInt(yearInput.value, 10) || new Date().getFullYear();
      updateDayOptions();
      curDay = parseInt(daySelect.value, 10) || 1;

      const formatted = `${curYear}-${String(curMonth).padStart(2, '0')}-${String(curDay).padStart(2, '0')}`;
      input.value = formatted;

      // Dispatch input & change events for real-time calculation
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));

      isInternalUpdate = false;
    };

    // Sync from Native Input -> Dropdowns/Inputs (when calendar picked or preset clicked)
    const syncFromNative = () => {
      if (isInternalUpdate) return;
      isInternalUpdate = true;

      const val = input.value;
      if (val && val.includes('-')) {
        const [y, m, d] = val.split('-');
        if (y && m && d) {
          curYear = parseInt(y, 10);
          curMonth = String(m).padStart(2, '0');
          curDay = parseInt(d, 10);

          monthSelect.value = curMonth;
          yearInput.value = curYear;
          updateDayOptions();
          daySelect.value = String(curDay).padStart(2, '0');
        }
      }

      isInternalUpdate = false;
    };

    // Listeners for dropdowns & year
    monthSelect.addEventListener('change', syncToNative);
    daySelect.addEventListener('change', syncToNative);
    yearInput.addEventListener('input', syncToNative);
    yearInput.addEventListener('change', syncToNative);

    // Listeners on native input (from calendar picker or external trigger)
    input.addEventListener('change', syncFromNative);
    input.addEventListener('input', syncFromNative);

    // Intercept property setter on the input element instance so external scripts setting .value sync instantly
    const ownDescriptor = Object.getOwnPropertyDescriptor(input, 'value') || 
                          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    if (ownDescriptor && ownDescriptor.set) {
      Object.defineProperty(input, 'value', {
        get() {
          return ownDescriptor.get.call(this);
        },
        set(val) {
          ownDescriptor.set.call(this, val);
          syncFromNative();
        },
        configurable: true
      });
    }

    // Connect calendar trigger button to modern professional calendar popup
    const triggerPicker = (e) => {
      if (e) e.stopPropagation();
      openProCalendar(input, calWrapper, (formatted) => {
        input.value = formatted;
        syncFromNative();
      });
    };

    calBtn.addEventListener('click', triggerPicker);
    calWrapper.addEventListener('click', triggerPicker);

    // Insert container into DOM before input
    const originalParent = input.parentNode;
    if (originalParent) {
      originalParent.insertBefore(container, input);
    }

    // Hide native input visually while keeping it inside calWrapper
    input.classList.add('sdp-hidden-native-input');
    calWrapper.appendChild(input);

    return container;
  }

  static attachAll(selector = 'input[type="date"]') {
    document.querySelectorAll(selector).forEach(el => SmartDatePicker.attach(el));
  }
}

/**
 * Professional Interactive Calendar Dropdown Popup
 * Attractive, modern UI with smooth transitions, Month/Year quick jump, and real-time date selection.
 */
class ProfessionalCalendarPopup {
  static popup = null;
  static activeInput = null;
  static onSelectCallback = null;
  static currentYear = new Date().getFullYear();
  static currentMonth = new Date().getMonth(); // 0-11
  static selectedDate = null; // YYYY-MM-DD

  static init() {
    if (this.popup) return;

    this.popup = document.createElement('div');
    this.popup.className = 'pro-cal-popup';
    this.popup.id = 'pro-cal-popup';

    this.popup.innerHTML = `
      <div class="pro-cal-header">
        <button type="button" class="pro-cal-nav-btn" id="pro-cal-prev" aria-label="Previous Month">‹</button>
        <div class="pro-cal-title-group">
          <select class="pro-cal-month-select" id="pro-cal-month-sel">
            <option value="0">January</option>
            <option value="1">February</option>
            <option value="2">March</option>
            <option value="3">April</option>
            <option value="4">May</option>
            <option value="5">June</option>
            <option value="6">July</option>
            <option value="7">August</option>
            <option value="8">September</option>
            <option value="9">October</option>
            <option value="10">November</option>
            <option value="11">December</option>
          </select>
          <select class="pro-cal-year-select" id="pro-cal-year-sel"></select>
        </div>
        <button type="button" class="pro-cal-nav-btn" id="pro-cal-next" aria-label="Next Month">›</button>
      </div>

      <div class="pro-cal-weekdays">
        <span class="weekend">Su</span>
        <span>Mo</span>
        <span>Tu</span>
        <span>We</span>
        <span>Th</span>
        <span>Fr</span>
        <span class="weekend">Sa</span>
      </div>

      <div class="pro-cal-days-grid" id="pro-cal-grid"></div>

      <div class="pro-cal-footer">
        <button type="button" class="pro-cal-footer-btn today-btn" id="pro-cal-today">Today</button>
        <button type="button" class="pro-cal-footer-btn" id="pro-cal-close">Close</button>
      </div>
    `;

    document.body.appendChild(this.popup);

    // Populate Year dropdown (1920 to 2080)
    const yearSel = document.getElementById('pro-cal-year-sel');
    for (let y = 1920; y <= 2080; y++) {
      const opt = document.createElement('option');
      opt.value = y;
      opt.textContent = y;
      yearSel.appendChild(opt);
    }

    // Nav listeners
    document.getElementById('pro-cal-prev').addEventListener('click', (e) => {
      e.stopPropagation();
      this.currentMonth--;
      if (this.currentMonth < 0) {
        this.currentMonth = 11;
        this.currentYear--;
      }
      this.render();
    });

    document.getElementById('pro-cal-next').addEventListener('click', (e) => {
      e.stopPropagation();
      this.currentMonth++;
      if (this.currentMonth > 11) {
        this.currentMonth = 0;
        this.currentYear++;
      }
      this.render();
    });

    document.getElementById('pro-cal-month-sel').addEventListener('change', (e) => {
      this.currentMonth = parseInt(e.target.value, 10);
      this.render();
    });

    document.getElementById('pro-cal-year-sel').addEventListener('change', (e) => {
      this.currentYear = parseInt(e.target.value, 10);
      this.render();
    });

    document.getElementById('pro-cal-today').addEventListener('click', (e) => {
      e.stopPropagation();
      const now = new Date();
      this.selectDate(now.getFullYear(), now.getMonth(), now.getDate());
    });

    document.getElementById('pro-cal-close').addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (this.popup && this.popup.classList.contains('active')) {
        if (!this.popup.contains(e.target) && !e.target.closest('.sdp-cal-wrapper')) {
          this.close();
        }
      }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.popup && this.popup.classList.contains('active')) {
        this.close();
      }
    });
  }

  static open({ inputId, anchorEl, onSelect }) {
    this.init();
    this.activeInput = typeof inputId === 'string' ? document.getElementById(inputId) : inputId;
    this.onSelectCallback = onSelect;

    let initDate = new Date();
    if (this.activeInput && this.activeInput.value && this.activeInput.value.includes('-')) {
      const parts = this.activeInput.value.split('-');
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1;
      const d = parseInt(parts[2], 10);
      if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
        initDate = new Date(y, m, d);
        this.selectedDate = this.activeInput.value;
      }
    }

    this.currentYear = initDate.getFullYear();
    this.currentMonth = initDate.getMonth();
    this.render();

    // Position popup anchored to button
    if (anchorEl) {
      const rect = anchorEl.getBoundingClientRect();
      const popupWidth = 295;
      let left = rect.left + window.scrollX;
      let top = rect.bottom + window.scrollY + 6;

      if (left + popupWidth > window.innerWidth - 10) {
        left = window.innerWidth - popupWidth - 14;
      }
      if (left < 10) left = 10;

      this.popup.style.left = `${left}px`;
      this.popup.style.top = `${top}px`;
    }

    this.popup.classList.add('active');
  }

  static close() {
    if (this.popup) {
      this.popup.classList.remove('active');
    }
  }

  static render() {
    document.getElementById('pro-cal-month-sel').value = this.currentMonth;
    document.getElementById('pro-cal-year-sel').value = this.currentYear;

    const grid = document.getElementById('pro-cal-grid');
    grid.innerHTML = '';

    const firstDayIndex = new Date(this.currentYear, this.currentMonth, 1).getDay(); // 0 (Sun) - 6 (Sat)
    const daysInMonth = new Date(this.currentYear, this.currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(this.currentYear, this.currentMonth, 0).getDate();

    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    // Leading days from previous month
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i;
      const cell = document.createElement('div');
      cell.className = 'pro-cal-cell other-month';
      cell.textContent = dayNum;
      cell.addEventListener('click', (e) => {
        e.stopPropagation();
        let prevM = this.currentMonth - 1;
        let prevY = this.currentYear;
        if (prevM < 0) { prevM = 11; prevY--; }
        this.selectDate(prevY, prevM, dayNum);
      });
      grid.appendChild(cell);
    }

    // Days of current month
    for (let d = 1; d <= daysInMonth; d++) {
      const cell = document.createElement('div');
      cell.className = 'pro-cal-cell';
      cell.textContent = d;

      const dateStr = `${this.currentYear}-${String(this.currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      if (dateStr === todayStr) {
        cell.classList.add('today');
      }
      if (this.selectedDate && dateStr === this.selectedDate) {
        cell.classList.add('selected');
      }

      cell.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectDate(this.currentYear, this.currentMonth, d);
      });
      grid.appendChild(cell);
    }

    // Trailing days from next month to fill grid
    const totalCells = firstDayIndex + daysInMonth;
    const remainingCells = (7 - (totalCells % 7)) % 7;
    for (let n = 1; n <= remainingCells; n++) {
      const cell = document.createElement('div');
      cell.className = 'pro-cal-cell other-month';
      cell.textContent = n;
      cell.addEventListener('click', (e) => {
        e.stopPropagation();
        let nextM = this.currentMonth + 1;
        let nextY = this.currentYear;
        if (nextM > 11) { nextM = 0; nextY++; }
        this.selectDate(nextY, nextM, n);
      });
      grid.appendChild(cell);
    }
  }

  static selectDate(year, month, day) {
    const formatted = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    this.selectedDate = formatted;

    if (this.activeInput) {
      this.activeInput.value = formatted;
      this.activeInput.dispatchEvent(new Event('input', { bubbles: true }));
      this.activeInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    if (typeof this.onSelectCallback === 'function') {
      this.onSelectCallback(formatted, year, month + 1, day);
    }

    this.close();
  }
}

// Global convenience function to open professional calendar
function openProCalendar(inputId, anchorEl, onSelect) {
  ProfessionalCalendarPopup.open({ inputId, anchorEl, onSelect });
}

// Auto-expose to window
if (typeof window !== 'undefined') {
  window.DateEngine = DateEngine;
  window.SmartDatePicker = SmartDatePicker;
  window.ProfessionalCalendarPopup = ProfessionalCalendarPopup;
  window.openProCalendar = openProCalendar;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { DateEngine, SmartDatePicker, ProfessionalCalendarPopup, openProCalendar };
}



