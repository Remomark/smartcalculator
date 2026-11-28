/**
 * Complete Catalog of SmartCalculator tools
 * Covers Date, Financial, Health/Fitness, Academic, and Math tools
 */
const CALCULATORS = [
  // Flagship Date & Time Tools
  {
    id: "date-calculator",
    name: "Date Calculator",
    icon: "📅",
    category: "date",
    categoryName: "Date & Time",
    flagship: true,
    url: "date-calculator.html",
    desc: "Calculate days, weeks, months between dates with weekend and public holiday exclusion.",
    keywords: ["date", "days between dates", "calendar difference", "working days", "holidays"]
  },
  {
    id: "age-calculator",
    name: "Age Calculator",
    icon: "🎂",
    category: "date",
    categoryName: "Date & Time",
    flagship: true,
    url: "age-calculator.html",
    desc: "Find exact age in years, months, days, hours, and next birthday countdown.",
    keywords: ["age", "birthday", "birth date", "chronological age"]
  },
  {
    id: "time-calculator",
    name: "Time Calculator",
    icon: "⏱️",
    category: "date",
    categoryName: "Date & Time",
    flagship: false,
    url: "time-calculator.html",
    desc: "Add or subtract hours, minutes, and seconds from any time or clock value.",
    keywords: ["time", "clock", "hours minutes seconds", "duration"]
  },
  {
    id: "hours-calculator",
    name: "Hours & Timesheet Calculator",
    icon: "⏰",
    category: "date",
    categoryName: "Date & Time",
    flagship: true,
    url: "hours-calculator.html",
    desc: "Calculate total work hours, lunch breaks, and gross pay for work timesheets.",
    keywords: ["hours", "timesheet", "payroll", "work hours", "overtime"]
  },

  // Academic & Grade
  {
    id: "gpa-calculator",
    name: "GPA Calculator",
    icon: "🎓",
    category: "academic",
    categoryName: "Academic",
    flagship: true,
    url: "gpa-calculator.html",
    desc: "Calculate cumulative high school or college GPA with weighted course credits.",
    keywords: ["gpa", "college gpa", "semester gpa", "grades"]
  },
  {
    id: "grade-calculator",
    name: "Final Grade Calculator",
    icon: "📝",
    category: "academic",
    categoryName: "Academic",
    flagship: false,
    url: "grade-calculator.html",
    desc: "Find what score you need on your final exam to secure an A, B, or desired grade.",
    keywords: ["grade", "final exam", "test score", "percentage"]
  },

  // Utilities
  {
    id: "password-generator",
    name: "Password Generator",
    icon: "🔐",
    category: "math",
    categoryName: "Security & Tools",
    flagship: true,
    url: "password-generator.html",
    desc: "Generate ultra-secure, cryptographically random passwords with custom symbols.",
    keywords: ["password", "secure password", "random generator", "passphrase"]
  },
  {
    id: "dice-roller",
    name: "Dice Roller & Probability",
    icon: "🎲",
    category: "math",
    categoryName: "Security & Tools",
    flagship: false,
    url: "dice-roller.html",
    desc: "Roll any combination of d4, d6, d8, d10, d12, d20 dice with instant total and stats.",
    keywords: ["dice", "random", "board games", "dnd", "die roller"]
  },
  {
    id: "ip-subnet-calculator",
    name: "IP Subnet Calculator",
    icon: "🌐",
    category: "math",
    categoryName: "Network & IT",
    flagship: false,
    url: "ip-subnet-calculator.html",
    desc: "Calculate IPv4 network address, broadcast, CIDR, and usable host IP ranges.",
    keywords: ["ip", "subnet", "cidr", "network", "ipv4"]
  },

  // Financial
  {
    id: "financial-calculator",
    name: "Loan & EMI Calculator",
    icon: "💰",
    category: "finance",
    categoryName: "Financial",
    flagship: true,
    url: "financial-calculator.html",
    desc: "Calculate monthly mortgage/loan payments, total interest, and amortization.",
    keywords: ["loan", "mortgage", "emi", "interest", "finance", "debt"]
  },
  {
    id: "percentage-calculator",
    name: "Percentage Calculator",
    icon: "📊",
    category: "finance",
    categoryName: "Financial",
    flagship: true,
    url: "percentage-calculator.html",
    desc: "Instant percentage increase, discount savings, percent of number, and ratio math.",
    keywords: ["percentage", "discount", "percent change", "markup"]
  },

  // Fitness & Health
  {
    id: "fitness-calculator",
    name: "BMI & Calorie Calculator",
    icon: "🥗",
    category: "fitness",
    categoryName: "Fitness & Health",
    flagship: true,
    url: "fitness-calculator.html",
    desc: "Calculate Body Mass Index (BMI), BMR, and daily calorie targets for weight goals.",
    keywords: ["bmi", "calorie", "body mass", "bmr", "health", "weight loss"]
  },

  // Unit Converter & Engineering
  {
    id: "conversion-calculator",
    name: "Unit Converter",
    icon: "🔄",
    category: "math",
    categoryName: "Math & Measurement",
    flagship: true,
    url: "conversion-calculator.html",
    desc: "Convert Length, Mass, Temperature, Digital Data, Speed, and Area with 0ms latency.",
    keywords: ["converter", "units", "metric", "imperial", "length", "temperature"]
  },
  {
    id: "concrete-calculator",
    name: "Concrete Slab Calculator",
    icon: "🏗️",
    category: "math",
    categoryName: "Construction & Math",
    flagship: false,
    url: "concrete-calculator.html",
    desc: "Estimate concrete volume in cubic yards or meters, and premix 60lb/80lb bags needed.",
    keywords: ["concrete", "cement", "slab", "yardage", "construction"]
  }
];
