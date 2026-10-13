🏠 HomeNova – Smart Home Automation System

A full-stack smart home automation web application that enables users to control devices, automate daily tasks, monitor energy consumption, and track home security through a unified dashboard.
✨ Features

- 💡 **Device Management** – Control smart lights, fans, plugs, and simulated sensors.
- ⚙️ **Smart Automation** – Automate tasks using schedules, sensor events, and custom rules.
- 📊 **Energy Monitoring** – Track estimated energy consumption and electricity costs.
- 🛡️ **Security Monitoring** – Monitor simulated motion events, doors, windows, and security alerts.
- 🏡 **Room Management** – Organize devices by rooms and monitor their status.
- 🔔 **Activity Tracking** – Maintain logs of device changes, automation executions, and notifications.
- 📱 **Responsive Dashboard** – Access the application through desktop and mobile browsers.
- 🔑 **No Paid API Keys** – Run locally using simulated IoT devices without paid external APIs.

🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend user interface |
| Vite | Frontend development and build tool |
| Python | Backend application logic |
| FastAPI | REST API development |
| SQLite | Local database |
| SQLAlchemy | Database operations |
| Recharts | Data visualization |
| Pytest | Backend testing |

🏗️ Project Architecture

```text
HomeNova/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── tests/
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   ├── package.json
│   └── vite.config.js
├── scripts/
├── .gitignore
└── README.md
```

*The directory structure represents the planned architecture and should be updated to match the implemented files.*

## ⚙️ Getting Started

### Prerequisites

- Python 3.11 or a compatible Python version
- Node.js and npm
- Git

 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd HomeNova
```

 2. Set Up the Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend URL: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

 3. Set Up the Frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite, usually http://localhost:5173.

> Run the backend and frontend in separate terminals. Ensure the frontend API configuration points to the running backend.

 🔄 How It Works

1. Users interact with the dashboard to manage devices and rooms.
2. React sends requests to the FastAPI backend.
3. The backend validates requests and updates device states in SQLite.
4. The automation engine evaluates configured triggers and conditions.
5. The device simulator generates sensor events and simulated readings.
6. Energy analytics and activity logs display stored application data.

 🔐 Privacy and Security

- Local-first development with no paid API keys required.
- Simulated devices work without physical IoT hardware.
- Backend input validation and error handling.
- Configurable local API access.
- No external cloud service required for the core demonstration.

 🧪 Testing

Run backend tests from the backend directory:

```bash
python -m pytest
```

 🚀 Future Enhancements

- Integration with compatible physical IoT devices.
- MQTT-based device communication.
- Advanced automation scheduling.
- Improved energy usage forecasting.
- User authentication and role-based access control.
- Progressive Web App support.

 🎯 Project Objective

To develop an accessible and energy-conscious smart home platform that combines device management, automation, monitoring, and security in one responsive web application.

## 📄 License

Choose and add an appropriate open-source license before distributing the project.

---

**HomeNova** — *Smarter Living, Simplified.* 🏡
