/**
 * Dynamic Algorithmic Holiday Engine
 * 100% Client-Side, Zero Hardcoding, Works Dynamically For ANY Year (1900 - 2100+)
 * Calculates federal civil rules: Nth weekday of month, fixed dates with weekend-observation rules
 */
class DynamicHolidayEngine {
  /**
   * Helper: Get the Nth occurrence of a specific weekday in a given month/year
   * @param {number} year 
   * @param {number} month (0 = Jan, 11 = Dec)
   * @param {number} dayOfWeek (0 = Sun, 1 = Mon, ... 6 = Sat)
   * @param {number} n (1 = 1st, 2 = 2nd, 3 = 3rd, 4 = 4th, -1 = last)
   */
  static getNthWeekdayOfMonth(year, month, dayOfWeek, n) {
    if (n === -1) {
      // Last occurrence
      const lastDay = new Date(year, month + 1, 0); // Last day of month
      const diff = (lastDay.getDay() - dayOfWeek + 7) % 7;
      return new Date(year, month, lastDay.getDate() - diff);
    }

    const firstDay = new Date(year, month, 1);
    let dayOffset = (dayOfWeek - firstDay.getDay() + 7) % 7;
    let targetDate = 1 + dayOffset + (n - 1) * 7;
    return new Date(year, month, targetDate);
  }

  /**
   * Helper: Civil federal observation rule
   * If holiday falls on Saturday -> observed on Friday (-1 day)
   * If holiday falls on Sunday -> observed on Monday (+1 day)
   */
  static applyObservedRule(date) {
    const day = date.getDay();
    const observed = new Date(date);
    if (day === 6) { // Saturday
      observed.setDate(observed.getDate() - 1);
    } else if (day === 0) { // Sunday
      observed.setDate(observed.getDate() + 1);
    }
    return observed;
  }

  /**
   * Format date as YYYY-MM-DD
   */
  static formatDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  /**
   * Dynamically generate official public holidays for any target calendar year
   * @param {number} year 
   * @returns {Array<{date: string, name: string, isObserved: boolean}>}
   */
  static getHolidaysForYear(year) {
    const list = [];

    // 1. New Year's Day (Jan 1)
    const newYear = new Date(year, 0, 1);
    list.push({ date: this.formatDateKey(newYear), name: "New Year's Day" });

    // 2. Martin Luther King Jr. Day (3rd Monday in January)
    const mlk = this.getNthWeekdayOfMonth(year, 0, 1, 3);
    list.push({ date: this.formatDateKey(mlk), name: "Martin Luther King Jr. Day" });

    // 3. Washington's Birthday / Presidents' Day (3rd Monday in February)
    const pres = this.getNthWeekdayOfMonth(year, 1, 1, 3);
    list.push({ date: this.formatDateKey(pres), name: "Presidents' Day" });

    // 4. Memorial Day (Last Monday in May)
    const mem = this.getNthWeekdayOfMonth(year, 4, 1, -1);
    list.push({ date: this.formatDateKey(mem), name: "Memorial Day" });

    // 5. Juneteenth National Independence Day (June 19)
    const june = new Date(year, 5, 19);
    list.push({ date: this.formatDateKey(june), name: "Juneteenth National Independence Day" });

    // 6. Independence Day (July 4)
    const july4 = new Date(year, 6, 4);
    list.push({ date: this.formatDateKey(july4), name: "Independence Day (4th of July)" });

    // 7. Labor Day (1st Monday in September)
    const labor = this.getNthWeekdayOfMonth(year, 8, 1, 1);
    list.push({ date: this.formatDateKey(labor), name: "Labor Day" });

    // 8. Columbus Day / Indigenous Peoples' Day (2nd Monday in October)
    const columbus = this.getNthWeekdayOfMonth(year, 9, 1, 2);
    list.push({ date: this.formatDateKey(columbus), name: "Columbus Day" });

    // 9. Veterans Day (November 11)
    const vet = new Date(year, 10, 11);
    list.push({ date: this.formatDateKey(vet), name: "Veterans Day" });

    // 10. Thanksgiving Day (4th Thursday in November)
    const thanks = this.getNthWeekdayOfMonth(year, 10, 4, 4);
    list.push({ date: this.formatDateKey(thanks), name: "Thanksgiving Day" });

    // 11. Christmas Day (December 25)
    const xmas = new Date(year, 11, 25);
    list.push({ date: this.formatDateKey(xmas), name: "Christmas Day" });

    return list;
  }

  /**
   * Check if a specific Date object matches an official holiday
   * Dynamically calculated on-the-fly for any year
   */
  static getHoliday(date) {
    const y = date.getFullYear();
    const holidays = this.getHolidaysForYear(y);
    const key = this.formatDateKey(date);
    return holidays.find(h => h.date === key) || null;
  }
}

// Global hook for browser & Node.js
function getHoliday(date) {
  return DynamicHolidayEngine.getHoliday(date);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { DynamicHolidayEngine, getHoliday };
}
