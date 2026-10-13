# HomeNova — Modern Smart Home Automation System

HomeNova is an elegant, full-stack **Smart Home Automation web application** built from scratch for local development and demonstration. It allows users to monitor and control simulated smart home devices, create rule-based automations, track energy analytics, oversee perimeter security, and audit real-time activity through a unified dashboard.

---

## 1. Features

- **Dynamic Interactive Dashboard**:
  - Live system greeting, current clock, summary KPI cards (total devices, active online, lights on, energy, security).
  - Quick batch actions: *All Lights Off*, *All Lights On*, *Add Device*.
  - Visual room cards with live temperature sensors and device counts.
  - Active & featured device cards with instantaneous controls.
- **Device Management**:
  - Full CRUD functionality across 8 device types:
    1. *Smart Light* (on/off, brightness 0–100%, calculated watt draw).
    2. *Smart Fan* (on/off, power draw).
    3. *Smart Plug / Outlet* (on/off switching).
    4. *Smart Thermostat* (target temperature regulation 16–30°C, ambient reading).
    5. *Motion Sensor* (PIR movement detection with automatic clearing).
    6. *Temperature Sensor* (bounded ambient climate drift).
    7. *Humidity Sensor* (relative air humidity percentage).
    8. *Door / Window Contact Sensor* (open/closed perimeter status).
  - Search by name, category filters (*Actuator* vs *Sensor*), room zone filters, and sorting.
  - Test Event simulation modal to test sensor changes manually without physical IoT hardware.
- **Room & Zone Management**:
  - Create, customize, edit, and delete rooms.
  - Room statistics and climate readings.
  - Deletion safety constraint: rooms containing devices cannot be deleted until devices are safely reassigned.
- **Rule-Based Automation Engine**:
  - Supports triggers: *Scheduled time (24h)*, *Motion detected*, *Door/window opened*, *Temperature threshold*, *Manual execution*.
  - Supports actions: *Turn on/off devices*, *Adjust brightness*, *Regulate thermostat*, *Trigger security alert*, *Push notification*.
  - Infinite recursion protection and loop prevention.
  - Chronological execution history with execution durations (in milliseconds) and status logs.
- **Device Simulator Engine**:
  - Background async service generating bounded ambient temperature & humidity fluctuations.
  - Automatic energy consumption recording (`record_energy_tick`) derived from instantaneous device wattage and runtime duration.
  - Configurable simulation interval (2s to 60s) with on/off toggle in settings.
- **Energy Analytics & Telemetry**:
  - Today's estimated consumption (kWh) and cost based on a configurable electricity tariff ($/kWh).
  - Real-time power draw (Watts) of active devices.
  - 12-hour hourly consumption area chart & 7-day daily trend bar chart (built with Recharts).
  - Consumption breakdown by room zone and top appliance table.
- **Security & Perimeter Monitoring**:
  - Three operational modes: `Disarmed`, `Armed Stay`, and `Armed Away`.
  - Breach detection: triggers critical alerts and notifications when doors open or motion is detected while armed.
  - Security event history with severity filtering (`info`, `warning`, `critical`).
- **Activity Log & Notifications**:
  - Persistent chronological timeline of physical device state changes, lifecycle events, and rule executions.
  - Header notification bell with unread badge counter, mark-as-read, and dismissal.
- **System Settings**:
  - Home name customization, time zone, energy tariff rate, simulation cadence, and one-click factory reset.

---

## 2. Technology Stack

### Backend
- **Python 3.11+ / 3.12**
- **FastAPI**: Modern async web framework with automatic OpenAPI documentation.
- **SQLAlchemy 2.0**: Declarative ORM models with SQLite.
- **Pydantic v2**: Request & response schema validation.
- **Uvicorn**: High-performance ASGI server.
- **Pytest**: Automated test suite with isolated SQLite database fixtures.

### Frontend
- **React 19 + Vite**: Fast modern frontend toolchain.
- **React Router 7**: Client-side single-page application navigation.
- **Vanilla CSS (Design System)**: Bespoke theme tokens with exact palette:
  - Main background: `#F7F7F2`
  - Surface: `#FFFFFF`
  - Primary dark: `#252820`
  - Accent green: `#748568`
  - Accent amber: `#D5A34A`
  - Secondary text: `#777C72`
- **Recharts**: Energy telemetry visualizations.
- **Lucide React**: Clean icons.

---

## 3. Project Structure

```
HomeNova/
├── backend/
│   ├── app/
│   │   ├── api/v1/          # REST endpoints (health, rooms, devices, automations, etc.)
│   │   ├── core/            # Configuration and database engine
│   │   ├── models/          # SQLAlchemy ORM models
│   │   ├── schemas/         # Pydantic v2 data transfer schemas
│   │   ├── services/        # Business logic, simulation engine, automations
│   │   └── main.py          # FastAPI application entry point
│   ├── tests/               # Pytest automated test suite
│   ├── requirements.txt
│   └── example.env
├── frontend/
│   ├── src/
│   │   ├── components/      # Common cards, modals, controls, and tables
│   │   ├── context/         # Toast notification provider
│   │   ├── layouts/         # Main layout with header and sidebar
│   │   ├── pages/           # Dashboard, Rooms, Devices, Automations, Energy, Security, etc.
│   │   ├── services/        # API client layer
│   │   ├── styles/          # CSS design system
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
├── scripts/
│   ├── seed.py              # Standalone demo data seeder
│   └── start_all.ps1        # PowerShell multi-window startup script
├── .gitignore
└── README.md
```

---

## 4. Getting Started (Windows PowerShell)

### Prerequisites
- Python 3.11+ or 3.12 installed (`python --version`)
- Node.js 18+ or 20+ installed (`node --version`, `npm --version`)

---

### Step 1: Backend Setup

Open a PowerShell terminal in the project root:

```powershell
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt
```

---

### Step 2: Database Initialization & Seeding

The application automatically seeds demo rooms, devices, and automations on first launch. You can also seed manually anytime:

```powershell
# From the project root with the backend venv active:
python scripts\seed.py
```

---

### Step 3: Frontend Setup

Open a terminal in the `frontend` folder:

```powershell
cd frontend
npm install --legacy-peer-deps
```

---

### Step 4: Run the Application

#### Option A: Single PowerShell Script (Recommended)
From the project root, run:

```powershell
.\scripts\start_all.ps1
```
This launches both the FastAPI backend and the Vite frontend dev server in separate windows.

#### Option B: Separate Terminals

**Terminal 1 (Backend):**
```powershell
cd backend
.\venv\Scripts\Activate.ps1
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
- API Root: [http://127.0.0.1:8000](http://127.0.0.1:8000)
- Interactive API Docs (Swagger): [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- Alternative Docs (ReDoc): [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)

**Terminal 2 (Frontend):**
```powershell
cd frontend
npm run dev
```
- Web Application: [http://localhost:5173](http://localhost:5173)

---

## 5. Running Automated Backend Tests

The backend test suite uses `pytest` against an isolated temporary SQLite database:

```powershell
# From project root with venv activated:
backend\venv\Scripts\pytest backend\tests -v
```

All 11 unit & integration test suites verify:
- Health check endpoints
- Room CRUD, duplicate prevention, and deletion constraints
- Device controls (on/off, brightness, thermostat, sensor simulation)
- Rule-based automation condition checking and execution
- Security modes (`disarmed`, `armed_stay`, `armed_away`) and breach alarms
- Energy calculations and analytics
- Notifications read status and settings persistence

---

## 6. Simulated Hardware Limitations

1. **Local Simulation Only**: Sensors and actuators operate locally within SQLite and memory. No physical Zigbee, Z-Wave, or Matter bridges are contacted.
2. **Security System Scope**: The security dashboard simulates alarm mode arming and perimeter trip notifications. It does not dispatch emergency services or police monitoring.
3. **Energy Projections**: Energy consumption (kWh) is calculated deterministically from device wattage ratings and operating duration; readings represent realistic simulation values rather than physical electric meter pulses.

---

## 7. License

Proprietary. All rights reserved. Designed and crafted for HomeNova Smart Home Automation.
