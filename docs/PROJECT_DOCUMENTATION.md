# InsideNav — Project Documentation

InsideNav is an indoor campus navigation web application for **J.I.T. College**, featuring an interactive Ground Floor SVG map, **Dijkstra shortest-path routing**, **Groq AI** bilingual assistant (English, Hindi, Hinglish), and an **Admin Portal** backed by **MongoDB Atlas**.

---

## 1. Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React, Vite, Tailwind CSS, Axios (`frontend/src/api/client.js`) |
| **Backend** | Python 3, FastAPI, Uvicorn, Pydantic (MVC architecture) |
| **Database** | MongoDB Atlas (`pymongo`) — database `insidenav` |
| **Routing** | Custom `IndoorGraphRouter` using `heapq` Dijkstra algorithm |
| **AI Engine** | Groq API (`qwen/qwen3.8-27b`) + deterministic `RuleIntentParser` & `DestinationResolver` fallback |

---

## 2. Folder Structure

```text
Inside-Nav/
├── backend/
│   ├── main.py                      # FastAPI entrypoint & MongoDB Atlas lifespan
│   ├── requirements.txt             # Python dependencies
│   ├── .env                         # Environment variables (MONGODB_URI, GROQ_API_KEY)
│   ├── app/
│   │   ├── config/
│   │   │   ├── env.py               # Settings & default building/floor IDs
│   │   │   └── db.py                # MongoDB Atlas connection manager
│   │   ├── models/
│   │   │   └── schemas.py           # Pydantic request/response schemas
│   │   ├── views/                   # JSON response formatters
│   │   ├── controllers/             # Business logic per domain
│   │   ├── routes/                  # FastAPI APIRouter modules (/api/v1/*)
│   │   ├── services/
│   │   │   ├── building_service.py  # MongoDB queries for buildings, floors, rooms, nodes, edges
│   │   │   ├── routing_engine.py    # Dijkstra shortest-path engine
│   │   │   ├── ai_service.py        # 2-step conversational origin/destination flow
│   │   │   └── ai/                  # GroqAdapter, RuleIntentParser, DestinationResolver
│   │   └── utils/
│   │       └── room_layout.py       # Room layout helper
│   └── tests/
│       └── test_ai_foundation.py    # 13 unit tests for AI intent & resolution
├── frontend/
│   ├── public/map/
│   │   └── jit-ground-floor-plan-v6.svg  # Clean architectural Ground Floor SVG
│   └── src/
│       ├── api/client.js            # Axios client for /api/v1
│       ├── components/maps/
│       │   └── JITGroundFloorMap.jsx # Interactive pan/zoom SVG map
│       ├── components/Map/
│       │   └── FloorMap.jsx         # Floor map wrapper (Ground live, 1st/2nd upcoming)
│       └── pages/                   # HomePage, MapPage, AdminPage, etc.
└── docs/
    ├── PROJECT_DOCUMENTATION.md     # Complete system documentation
    └── MAP_QA.md                    # Map, corridors, nodes, edges & routing Q&A
```

---

## 3. Core Features

1. **Ground Floor Live + Upcoming Floors:** Ground Floor (`floor_number: 0`) is live with 76+ mapped rooms/labs/cabins; 1st and 2nd floors are marked `upcoming`.
2. **2-Step Conversational AI Navigation:**
   - User asks destination (e.g. *"Mujhe HOD Civil jana hai"*).
   - Nav AI resolves the destination and asks *"Where are you standing right now?"* (`needs_origin: true`).
   - User replies with a room or landmark (e.g. *"Main Entrance"*), and the app redirects to `/map` with the calculated Dijkstra route.
   - Combined single-message queries (e.g. *"Main SBI Bank ke paas khada hu, mujhe HOD Civil jana hai"*) are also supported.
3. **Admin Dashboard:** Manage buildings, floors, rooms, departments, facilities, emergency locations, navigation nodes, and edges.

---

## 4. API Endpoints (`/api/v1`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/health` | Service & MongoDB Atlas connection status |
| `GET` | `/api/v1/buildings` | List buildings with floor summaries |
| `GET` | `/api/v1/buildings/{id}/floors/{num}` | Full floor map data (rooms, nodes, corridors, plan) |
| `GET` | `/api/v1/rooms/search?q=...` | Search rooms by name, number, department, or category |
| `GET` | `/api/v1/rooms/facilities` | List campus facilities |
| `GET` | `/api/v1/navigation/route` | Calculate Dijkstra shortest path (`from_node`, `to_node`, `accessible_only`) |
| `GET` | `/api/v1/ai/status` | Groq AI & local engine status |
| `POST` | `/api/v1/ai/chat` | Conversational intent + 2-step navigation resolution |
| `POST` | `/api/v1/admin/login` | Admin authentication |
| `CRUD` | `/api/v1/admin/{buildings,floors,rooms,departments,facilities,emergency,nodes,edges}` | Admin management endpoints |

---

## 5. Running Locally

### Backend (Python FastAPI)
```powershell
cd backend
pip install -r requirements.txt
python main.py
```
Runs on `http://localhost:8000` (Swagger docs at `/docs`).

### Frontend (React + Vite)
```powershell
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`.
