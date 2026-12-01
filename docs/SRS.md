# Software Requirements Specification (SRS)
## Project: InsideNav — Smart Indoor Campus Navigation System

**Version:** 1.0.0  
**Date:** December 2026  

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the functional and non-functional requirements for **InsideNav**, an indoor navigation and AI assistant platform built for **J.I.T. College**. It serves as the authoritative reference for developers, testers, and stakeholders.

### 1.2 Scope
InsideNav enables students, visitors, and staff to:
- View an interactive, zoomable, mobile-optimized **Ground Floor** architectural map.
- Compute shortest indoor walking routes between any two locations using **Dijkstra's algorithm**.
- Interact with **Nav AI** in English, Hindi, or Hinglish using a 2-step conversational flow (destination + current standing location).
- Manage buildings, floors, rooms, facilities, emergency points, and navigation graph nodes/edges through an **Admin Portal**.

### 1.3 Definitions & Acronyms
- **SRS:** Software Requirements Specification
- **API:** Application Programming Interface (`/api/v1`)
- **SVG:** Scalable Vector Graphics
- **AI:** Artificial Intelligence (Groq LLM `qwen/qwen3.8-27b` + deterministic rule fallback)

---

## 2. Overall Description

### 2.1 Product Perspective
InsideNav follows a decoupled client-server architecture:
- **Frontend:** React + Vite + Tailwind CSS SPA communicating over HTTP/JSON via Axios.
- **Backend:** Python FastAPI MVC server exposing RESTful `/api/v1/*` endpoints.
- **Database:** MongoDB Atlas (`insidenav` database) storing buildings, floors, rooms, corridors, navigation nodes, navigation edges, departments, and admin users.

### 2.2 User Classes
1. **Campus Visitor / Student:** Searches rooms, asks Nav AI for directions, views shortest routes on the map.
2. **Building Manager / Admin:** Logs into `/admin` to create, update, or delete buildings, floors, rooms, facilities, emergency points, nodes, and edges.

### 2.3 Operating Environment
- **Client:** Modern desktop and mobile web browsers (Chrome, Safari, Edge, Firefox).
- **Server:** Python 3.10+, FastAPI, Uvicorn (`0.0.0.0:8000`).
- **Database:** MongoDB Atlas Cloud (`pymongo`).

### 2.4 Design & Implementation Constraints
- Ground Floor (`floor_number: 0`) is `live`; 1st and 2nd floors are marked `upcoming`.
- AI responses must never hallucinate non-existent rooms; all targets must resolve against verified MongoDB records.
- Secret credentials (`GROQ_API_KEY`, `MONGODB_URI`) must remain in `backend/.env` only.

---

## 3. Functional Requirements

### FR-1: Interactive Floor Map
- **FR-1.1:** The system shall render the Ground Floor architectural SVG (`jit-ground-floor-plan-v6.svg`) with corridor overlays, room polygons, and block labels.
- **FR-1.2:** Users shall be able to pan and zoom smoothly on both desktop (mouse drag + wheel) and mobile (`touch-action: none` 1:1 touch panning).
- **FR-1.3:** Map labels shall scale dynamically by zoom level and viewport width (smaller font range on mobile `< 640px`).
- **FR-1.4:** Selecting 1st or 2nd floor shall display an "Upcoming" status without crashing.

### FR-2: Indoor Shortest-Path Routing
- **FR-2.1:** The backend shall construct an undirected weighted graph from `navigationnodes` and `navigationedges` in MongoDB Atlas.
- **FR-2.2:** `GET /api/v1/navigation/route` shall compute the shortest path using Dijkstra's algorithm (`heapq`), returning `path`, `path_nodes`, `distance_meters`, `estimated_seconds`, and turn-by-turn `instructions`.
- **FR-2.3:** When `accessible_only=true`, the router shall exclude non-wheelchair-accessible edges and nodes.

### FR-3: Nav AI Conversational Assistant
- **FR-3.1:** `POST /api/v1/ai/chat` shall parse English, Hindi, and Hinglish queries via Groq (`qwen/qwen3.8-27b`) with automatic fallback to `RuleIntentParser`.
- **FR-3.2:** If the user provides only a destination, Nav AI shall resolve it and ask for their current standing location (`needs_origin: true`, `pending_destination`).
- **FR-3.3:** Once both origin and destination are resolved, Nav AI shall return `ready_to_navigate: true` with `origin_target` and `navigation_target` so the frontend redirects to `/map` and draws the route.

### FR-4: Room Search & Facilities Directory
- **FR-4.1:** `GET /api/v1/rooms/search?q=...` shall support multi-token case-insensitive matching across room name, number, department, category, and description.
- **FR-4.2:** `GET /api/v1/rooms/facilities` shall return categorized campus facilities (labs, offices, bank, emergency, entrances).

### FR-5: Admin Management Portal
- **FR-5.1:** `POST /api/v1/admin/login` shall authenticate Building Managers against `adminusers` or configured manager credentials.
- **FR-5.2:** Authenticated admins shall be able to perform full CRUD operations on buildings, floors, rooms, departments, facilities, emergency locations, navigation nodes, and navigation edges.

---

## 4. Non-Functional Requirements

- **NFR-1 (Performance):** Route calculation and room search responses shall complete in under 200ms for typical campus graph sizes (~170+ nodes).
- **NFR-2 (Reliability):** If Groq API is unreachable or times out, `NavAIService` shall seamlessly fall back to `RuleIntentParser` without failing the request.
- **NFR-3 (Usability):** Mobile map panning shall operate at 60fps without browser scroll interference (`touch-action: none`).
- **NFR-4 (Maintainability):** Backend follows strict MVC separation (`models/`, `views/`, `controllers/`, `routes/`, `services/`, `config/`).

---

## 5. Data Model Summary (MongoDB Atlas)

- `buildings`: `_id`, `name`, `code`, `total_floors`, `default_floor`, `status`
- `floors`: `_id`, `building_id`, `floor_number`, `floor_name`, `status`, `corridors`, `units_per_meter`
- `rooms`: `_id`, `building_id`, `floor_id`, `node_id`, `door_node`, `room_number`, `name`, `category`, `department`, `x`, `y`
- `navigationnodes`: `_id`, `floor_id`, `node_code`, `name`, `x`, `y`, `node_type`, `is_accessible`
- `navigationedges`: `_id`, `floor_id`, `from_node_id`, `to_node_id`, `distance_meters`, `wheelchair_accessible`
- `departments` & `adminusers`
