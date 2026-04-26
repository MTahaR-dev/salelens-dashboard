# SalelLens — Universal Data Analytics Dashboard

> Upload any data file and instantly get a fully interactive analytics dashboard. No configuration. No API keys. Works entirely in your browser.

---

## Overview

SalelLens is a browser-native data analytics dashboard that accepts any structured data file and automatically generates visualizations, KPI cards, trend charts, and distribution breakdowns — all without any backend or API calls.

It auto-detects column types, identifies numeric and date fields, and renders the most relevant charts for your data automatically.

---

## Supported File Formats

| Format | Extension | Notes |
|--------|-----------|-------|
| CSV | .csv | Comma-separated values |
| Excel | .xlsx .xls .xlsm | Reads first sheet automatically |
| JSON | .json | Array of objects or nested object |
| Tab-Separated | .txt .tsv | Auto-detects delimiter |

---

## Features

- **Zero configuration** — drop any file and the dashboard builds itself
- **Auto column detection** — identifies numeric, date, and category columns automatically
- **Dynamic KPI cards** — sum, average, max, min for every numeric column
- **Trend timeline** — line chart aggregated over detected date columns
- **Distribution charts** — donut and bar charts for category breakdowns
- **Data table** — full paginated table with all rows and columns
- **Drag and drop** — drag files directly onto the upload zone
- **Manual CSV entry** — paste CSV data directly without uploading a file
- **No API key required** — all parsing happens in the browser

---

## Tech Stack

| Technology | Purpose |
|------------|---------|
| React 19 + TypeScript | Frontend framework |
| Vite 6 | Build tool and dev server |
| Recharts | Data visualization |
| XLSX.js | Excel file parsing |
| Tailwind CSS 4 | Styling |
| Framer Motion | Animations |
| date-fns | Date parsing and formatting |

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/MTahaR-dev/salelens-dashboard.git
   cd salelens-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser** and go to `http://localhost:3000`

---

## How to Use

1. Open the app in your browser
2. Drop any CSV, Excel, JSON or TXT file onto the upload zone
3. The dashboard automatically renders:
   - KPI summary cards for all numeric columns
   - Trend chart over date columns
   - Distribution breakdown by category columns
   - Full data table
4. Use the dropdowns to switch between different metrics and dimensions

---

## Sample Data

The `Sample Data/` folder contains a ready-to-use Excel file with 5 different sheets and 2,050 rows to test all dashboard features:

- **E-Commerce Orders** — 500 rows of order data
- **HR Employee Data** — 300 rows of employee records
- **Hospital Records** — 400 rows of patient data
- **Student Academics** — 350 rows of student grades
- **Market Data** — 500 rows of stock and crypto prices

---

## Project Structure

```
salelens-dashboard/
├── src/
│   ├── App.tsx                     # Main app and state management
│   ├── types.ts                    # TypeScript type definitions
│   ├── constants.ts                # App constants
│   ├── components/
│   │   ├── DataInput.tsx           # File upload and parsing
│   │   ├── Charts.tsx              # Chart components
│   │   ├── DashboardComponents.tsx # KPI cards and layout
│   │   └── DataTable.tsx           # Paginated data table
│   ├── hooks/
│   │   └── useDashboardData.ts     # Data processing logic
│   └── lib/
│       └── utils.ts                # CSV parser and utilities
├── Sample Data/
│   └── mega_test_data.xlsx         # Sample data for testing
├── index.html
├── package.json
└── vite.config.ts
```

---

## Author

**Muhammad Taha Rashid**
- GitHub: [@MTahaR-dev](https://github.com/MTahaR-dev)
- LinkedIn: [muhammad-taha-rashid](https://www.linkedin.com/in/muhammad-taha-rashid-408416283/)

---

*Built as part of the Google AI Professional Certificate — AI for App Building course.*
