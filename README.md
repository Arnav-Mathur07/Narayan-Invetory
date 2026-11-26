# NARAYAN INVENTORY
### AI-Powered Multi-Store Demand Forecasting & Inventory Optimization Platform

> **"See Demand Before It Happens."**

[![Python 3.11](https://img.shields.io/badge/Python-3.11.9-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.163.1-009688.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18.3.1-61DAFB.svg)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4.15-38B2AC.svg)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

An integrated, explainable, production-grade AI decision-support platform designed with a **Hybrid Futuristic + Luxury Editorial + Data-Dense** aesthetic. Narayan Inventory forecasts item demand across multiple retail and e-commerce distribution nodes, optimizes multi-echelon replenishment levels, and provides advisory inter-store stock rebalancing with origin-retention safeguards.

---

## 1. Visual Brand Identity & Design System

- **Brand Name**: NARAYAN INVENTORY
- **Tagline**: *"See Demand Before It Happens"*
- **Design Philosophy**: Hybrid Futuristic + Luxury Editorial + Data-Dense combining Palantir operational command, Linear interface precision, and Vercel dark refinement.
- **Color Tokens**:
  - Primary Background: `#080B14`
  - Secondary Background: `#0D1220`
  - Elevated Surface: `#151C2E`
  - Secondary Surface: `#1B2539`
  - Borders: `#263149` / `#324160`
  - Accents: Cobalt `#647CFF`, Flux Cyan `#16C9E8`, Violet `#9B72FF`
  - Semantic: Emerald Success `#18C995`, Amber Warning `#F5B942`, Rose Critical `#F05B72`
- **Typography Tokens**:
  - Headings: Space Grotesk
  - Interface: Inter
  - Tabular Numerals & Code: Fira Code

---

## 2. System Architecture

The application is architected following clean Domain-Driven Design (DDD) principles:

```
DSP/
├── backend/
│   ├── app/
│   │   ├── main.py                  # ASGI FastAPI application with CORS and life cycle
│   │   ├── core/                    # App settings, DB engine (PostgreSQL / SQLite WAL)
│   │   ├── models/                  # 14 SQLAlchemy ORM relational models
│   │   ├── schemas/                 # Pydantic v2 validation contracts
│   │   ├── api/v1/                  # REST API controllers (Dashboard, Forecasting, Inventory, Transfers, etc.)
│   │   ├── preprocessing/           # Ingestion, cleaning, anomaly detection, continuous aggregation
│   │   ├── forecasting/             # 5 Model tiers, chronological backtesting, prediction bounds
│   │   ├── optimization/            # Statistical safety stock, DDLT, ROP, pack size rounding
│   │   ├── allocation/              # Advisory multi-store stock rebalancer with source protection
│   │   └── utils/                   # Explanation generator and mathematical helpers
│   └── tests/                       # Comprehensive pytest suite (18 automated tests)
├── frontend/
│   ├── src/
│   │   ├── components/              # NarayanShell, NarayanLogo, NetworkTopologyCanvas, Layout
│   │   ├── pages/                   # 8 Dedicated dark luxury enterprise views
│   │   ├── services/                # Unified API client
│   │   └── index.css                # Cybernetic grid, glassmorphic panels, glowing shadows
│   ├── dist/                        # Optimized production frontend build
│   └── package.json                 # React 18, Vite, Tailwind CSS, Recharts, Lucide Icons, Framer Motion
├── docker-compose.yml               # Multi-container production deployment definition
├── Dockerfile                       # Multi-stage production container build
└── requirements.txt                 # Backend Python dependencies
```

---

## 3. Core Functional Modules

### A. The 8 Dedicated Enterprise Pages
1. **Intelligence Overview**: Multi-store high-level KPIs, 30-day sales volume, total inventory valuation, stockout risk distribution, sales vs. forecast area chart, and inventory health distribution.
2. **Demand Forecasting**: Store, SKU, and category selector, configurable horizons (7, 30, 90 days), model comparison toggle, interactive actuals vs. predicted curves with 95% confidence intervals, and chronological backtesting leaderboards.
3. **Inventory Command**: Comprehensive tabular grid showing On-Hand, On-Order, Inventory Position, Days-of-Supply, Safety Stock, Reorder Point, and risk status badges.
4. **Replenishment**: Prioritized ordering queue with MOQ and Pack Size adjustments, one-click CSV export, and an expandable **AI Audit Trail** detailing the mathematical rationale behind every order.
5. **Network Topology & Transfers**: Interactive visual fulfillment node canvas with animated Bézier transfer lines, node diagnostics drawer, and advisory rebalancing matrix with origin safeguards.
6. **Model Evaluation & Tournament**: Out-of-sample chronological backtest comparison across all 5 model families evaluating MAE, RMSE, WAPE, and Forecast Bias.
7. **Dataset Management & Quality**: Ingestion health report, anomaly filtering statistics, continuous zero-demand filling, CSV file upload drag-and-drop, and demo dataset reset button.
8. **Settings & Governance**: Interactive service-level slider ($90\% - 99\%$), default forecast horizons, lead-time parameters, and holding cost rates.

---

## 4. Mathematical & Algorithmic Formulations

### 1. Demand During Lead Time ($DDLT$)
Rather than multiplying an arbitrary daily average by lead time $L$, $DDLT$ is calculated by summing the daily point forecasts generated by the chosen model over the replenishment window:
$$DDLT = \sum_{i=1}^{L} \hat{y}_{t+i}$$

### 2. Statistical Safety Stock ($SS$)
Under demand and lead-time variability:
$$SS = Z \times \sqrt{L \cdot \sigma_d^2 + \bar{d}^2 \cdot \sigma_L^2}$$
Where $Z = \Phi^{-1}(\text{Service Level})$ (e.g. $95\% \to Z = 1.645$).

### 3. Reorder Point ($ROP$)
$$ROP = DDLT + SS$$

### 4. Inventory Position & Replenishment Quantity
$$\text{Inventory Position } (IP) = \text{On-Hand} + \text{On-Order} - \text{Backorders}$$
If $IP \le ROP$, replenishment is triggered to reach Order-Up-To Level $S = DDLT_{R+L} + SS$:
$$Q_{\text{net}} = \max(0, S - IP)$$
$$Q_{\text{rec}} = \max\left(MOQ, \; \left\lceil \frac{Q_{\text{net}}}{\text{Pack Size}} \right\rceil \times \text{Pack Size}\right)$$

### 5. Multi-Store Allocation Safeguard Invariant
For any candidate sending store $S_{\text{src}}$:
$$\text{Available Surplus} = \max\left(0, \; IP_{S_{\text{src}}} - ROP_{S_{\text{src}}} - 0.5 \cdot SS_{S_{\text{src}}}\right)$$
If $\text{Available Surplus} \le 0$, the transfer is strictly forbidden.

### 6. Forecasting Error Metrics
- **Weighted Absolute Percentage Error (WAPE)**:
  $$\text{WAPE} = \frac{\sum_{i=1}^N |y_i - \hat{y}_i|}{\sum_{i=1}^N y_i} \times 100\%$$
- **Mean Absolute Error (MAE)**:
  $$\text{MAE} = \frac{1}{N} \sum_{i=1}^N |y_i - \hat{y}_i|$$
- **Forecast Bias (%)**:
  $$\text{Bias} = \frac{\sum_{i=1}^N (\hat{y}_i - y_i)}{\sum_{i=1}^N y_i} \times 100\%$$

---

## 5. Forecasting Model Hierarchy

| Tier | Model | Type | Features / Logic |
| :--- | :--- | :--- | :--- |
| **Model 1** | Naive Baseline | Baseline | $\hat{y}_{t+h} = y_t$ (Most recent observed demand) |
| **Model 2** | Seasonal Naive | Baseline | $\hat{y}_{t+h} = y_{t+h-7k}$ (Weekly cyclical repetition) |
| **Model 3** | Moving Average | Statistical | 14-day trailing rolling mean |
| **Model 4** | Holt-Winters | Statistical | Additive Level + Trend + 7-Day Seasonality with dampening |
| **Model 5** | Gradient Boosted Regressor | Machine Learning | Leak-free lags (1,2,3,7,14,21,28), rolling window statistics, calendar features, and promotions |

---

## 6. Local Setup & Startup Instructions

### Prerequisites
- Python 3.11+
- Node.js 20+ and npm 10+ (for frontend development)

### Quick Start (Unified Mode)
1. Install Python requirements:
   ```bash
   pip install -r requirements.txt
   ```
2. Start the unified FastAPI application (serves both API and compiled frontend):
   ```bash
   python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
   ```
3. Open your browser and navigate to:
   - **Narayan Inventory Dashboard**: `http://localhost:8000/`
   - **Interactive API Documentation (Swagger)**: `http://localhost:8000/docs`
   - **Alternative ReDoc**: `http://localhost:8000/redoc`

### Frontend Development Mode (Hot Reload)
If modifying the React frontend:
```bash
cd frontend
npm install
npm run dev
```
The Vite development server will launch at `http://localhost:5173/` with automatic API proxying to port 8000.

---

## 7. Running Automated Tests

Run the comprehensive pytest test suite inside the workspace:
```bash
python -m pytest backend/tests -v
```

### Verified Test Results (18 Passed / 100% Green):
- `test_allocation.py::test_transfer_engine_respects_source_protection` **PASSED**
- `test_api.py::test_health_check_endpoint` **PASSED**
- `test_api.py::test_dashboard_summary_endpoint` **PASSED**
- `test_api.py::test_dashboard_inventory_health_endpoint` **PASSED**
- `test_api.py::test_stores_endpoints` **PASSED**
- `test_api.py::test_products_endpoints` **PASSED**
- `test_api.py::test_inventory_and_recommendations_endpoints` **PASSED**
- `test_api.py::test_transfers_endpoint` **PASSED**
- `test_api.py::test_forecast_performance_endpoint` **PASSED**
- `test_api.py::test_data_quality_endpoint` **PASSED**
- `test_forecasting.py::test_metrics_calculation` **PASSED**
- `test_forecasting.py::test_all_models_fit_and_predict` **PASSED**
- `test_forecasting.py::test_chronological_evaluation_produces_valid_metrics` **PASSED**
- `test_optimization.py::test_safety_stock_formula` **PASSED**
- `test_optimization.py::test_safety_stock_with_lead_time_variability` **PASSED**
- `test_preprocessing.py::test_cleaner_handles_returns_and_duplicates` **PASSED**
- `test_preprocessing.py::test_demand_aggregator_fills_zero_sales_days` **PASSED**
- `test_preprocessing.py::test_feature_engineering_has_no_future_leakage` **PASSED**
