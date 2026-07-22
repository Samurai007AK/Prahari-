# PRAHARI - Maritime Risk Intelligence Dashboard

## Project Overview
AI-powered maritime risk intelligence dashboard for monitoring vessel traffic and assessing geopolitical risks in shipping corridors (Strait of Hormuz, Persian Gulf, Indian Ocean).

## Tech Stack
- **Backend**: Python FastAPI with Pydantic models
- **Frontend**: Next.js 14 with TypeScript and Tailwind CSS
- **Database**: Neo4j (Docker)
- **Map**: Leaflet.js with animated vessel markers
- **Containerization**: Docker Compose

## Project Structure
```
F:\et ai\
├── backend/
│   ├── src/
│   │   ├── main.py                    # FastAPI app with CORS, health, metrics
│   │   ├── api/
│   │   │   ├── requests.py            # POST/GET request endpoints
│   │   │   ├── results.py             # Dynamic results with varied confidence scores
│   │   │   └── status.py              # Status endpoint + WebSocket
│   │   ├── models/
│   │   │   ├── request.py             # Request model with status enum
│   │   │   ├── result.py              # Result model with confidence/findings
│   │   │   ├── user.py                # User model
│   │   │   └── status.py              # SystemStatus model
│   │   ├── services/
│   │   │   ├── request_service.py     # Input validation (10MB limit)
│   │   │   ├── request_storage.py     # Thread-safe in-memory storage
│   │   │   ├── session_state.py       # Session management (30min timeout)
│   │   │   ├── timeout_handler.py     # Task timeout detection (5min)
│   │   │   ├── queue_rate_limiter.py  # Rate limiter (60/min) + async queue
│   │   │   └── fallback_service.py    # JSON file cache with fallback
│   │   ├── middleware/
│   │   │   └── auth.py               # Bearer token + X-User-ID auth
│   │   ├── utils/
│   │   │   ├── logger.py              # Structured logging
│   │   │   └── exceptions.py          # Custom exceptions + handler
│   │   └── knowledge_graph/
│   │       └── graph_client.py        # Neo4j client
│   ├── agents/                        # Existing Prahari agents (not part of dashboard)
│   │   ├── risk_agent_langgraph.py
│   │   ├── reserve_agent.py
│   │   ├── procurement_orchestrator_crewai.py
│   │   └── scenario_modeller.py
│   ├── tests/
│   │   └── load_test.py               # Load testing script (100+ concurrent)
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx               # Main dashboard with 3-panel layout
│   │   │   ├── layout.tsx             # Dark theme root layout
│   │   │   └── globals.css            # Dark theme styles, animations
│   │   ├── components/
│   │   │   ├── MapView.tsx            # Leaflet map with animated vessels
│   │   │   ├── RequestForm.tsx        # Dark-themed input form
│   │   │   ├── ResultsPanel.tsx       # Dynamic results display
│   │   │   ├── StatusDashboard.tsx    # System health metrics
│   │   │   ├── HistorySection.tsx     # Request history list
│   │   │   ├── ConfirmationPanel.tsx  # Success confirmation
│   │   │   ├── AgentReasoningPanel.tsx
│   │   │   ├── ErrorBanner.tsx
│   │   │   └── LoadingSkeleton.tsx
│   │   ├── services/
│   │   │   ├── api.ts                 # Axios client with retry logic
│   │   │   └── results_service.ts     # Results API service
│   │   ├── hooks/
│   │   │   └── useOfflineDetection.ts # Offline mode detection
│   │   └── types/
│   │       └── index.ts               # TypeScript interfaces
│   ├── Dockerfile
│   ├── package.json
│   ├── tailwind.config.js
│   └── next.config.js
├── docker-compose.yml                 # Neo4j + Backend + Frontend
├── .env                               # Environment config
├── .env.example                       # Environment template
├── .gitignore
└── specs/
    └── 001-ai-dashboard-app/
        ├── spec.md                    # Feature specification
        ├── plan.md                    # Implementation plan (template)
        ├── tasks.md                   # 50 tasks, all completed
        ├── quickstart.md              # Validation scenarios
        └── checklists/
            └── requirements.md        # 16/16 passing
```

## Running Services
| Service | URL | Port |
|---------|-----|------|
| Frontend | http://localhost:3000 | 3000 |
| Backend API | http://localhost:8000 | 8000 |
| Neo4j Browser | http://localhost:7474 | 7474 |

## API Endpoints
- `POST /api/requests/` - Submit AI processing request
- `GET /api/requests/` - List all requests (with skip/limit)
- `GET /api/requests/{id}` - Get specific request
- `GET /api/results/{id}` - Get results (dynamic based on input)
- `GET /api/status/` - System status + WebSocket
- `GET /health` - Health check with uptime, sessions, queue
- `GET /metrics` - System metrics

## Key Features Implemented

### Backend
- Thread-safe request storage with RLock
- Session state management (30min timeout)
- Rate limiting (60 requests/minute)
- Request queue with max 10 concurrent
- Timeout handling (5 minutes)
- Input validation (10MB max, text checks)
- Dynamic results generation based on input content
- Bearer token authentication framework
- Structured logging
- Health check with system metrics

### Frontend
- Dark-themed professional dashboard (slate-900)
- Three-panel layout: Controls | Map | Status
- Animated Leaflet map with:
  - Moving vessel markers with smooth interpolation
  - Pulsing glow effects on vessels
  - Ship wake trails
  - Route polylines with fading trails
  - Animated risk corridors (breathing/pulsing)
- Tab navigation: Submit Request | Results | History
- Dynamic results with varied confidence scores
- Request history with status badges
- Error handling with retry buttons
- Offline detection with localStorage caching

### Map Animations (from open source research)
- Vessel movement via requestAnimationFrame interpolation
- CSS keyframe animations for pulse/glow effects
- L.Polyline trails capped at 30 points
- Risk corridor intensity based on score (50-79: breathe, 80+: pulse)
- Ship wake rotation based on travel direction

## Dynamic Results Logic
Confidence scores vary based on:
- Text length (longer = higher, up to +0.10)
- Keywords: vessel, tanker, strait, port, crude, oil (+0.02 each)
- Processing type base: analysis=0.75, prediction=0.60, classification=0.80
- Deterministic noise (±0.05) seeded from request ID

Findings vary by:
- Location keywords → geographic risk indicators
- Vessel keywords → maritime/fleet findings
- Energy keywords → commodity market activity
- Processing type → different finding categories

## Constitution (Prahari v1.0.0)
1. **Data Integrity** - All data validated before use
2. **Agent Transparency** - Structured, auditable outputs
3. **Fallback Resilience** - Cached data with staleness indicators
4. **Modular Architecture** - Independent, testable components
5. **Real-time Performance** - Updates within 2 seconds

## Tasks Completed (50/50)
- Phase 1: Setup (T001-T005)
- Phase 2: Foundational (T006-T011)
- Phase 3: User Story 1 - Submit Request (T012-T018)
- Phase 4: User Story 2 - View Results (T019-T024)
- Phase 5: User Story 3 - Monitor Status (T025-T029)
- Phase 6: Polish (T030-T034)
- Phase 7: Convergence (T035-T044)
- Phase 8: Convergence (T045-T047)
- Phase 9: Verification & Fixes (T048-T050)

## How to Run
```bash
docker-compose down -v
docker-compose up -d
```

## Known Issues / Future Work
- `plan.md` is still a template (never filled by /speckit.plan)
- Backend uses in-memory storage (data lost on restart)
- No real AI processing (returns mock results)
- Neo4j graph client exists but not connected to dashboard
- Pre-existing agents in backend/agents/ are from original Prahari project
