# Prahari - Project Structure & Dependencies

## Directory Tree

```
prahari/
├── docker-compose.yml                    # Orchestrates all services
├── .env                                  # API keys (EIA, GFW, Neo4j)
├── .gitignore
├── README.md
│
├── backend/                              # Python FastAPI backend
│   ├── requirements.txt                  # Python dependencies
│   ├── Dockerfile                        # Backend container
│   ├── main.py                           # FastAPI app entry point
│   │
│   ├── agents/                           # AI Agents
│   │   ├── __init__.py
│   │   ├── risk_agent.py                 # Geopolitical Risk Intelligence Agent (LangGraph)
│   │   ├── scenario_modeller.py          # Disruption Scenario Modeller (Kilian SVAR)
│   │   ├── procurement_orchestrator.py   # Adaptive Procurement Orchestrator (CrewAI)
│   │   └── reserve_agent.py              # Strategic Reserve Optimisation Agent
│   │
│   ├── data/                             # Data ingestion layer
│   │   ├── __init__.py
│   │   ├── gdelt_fetcher.py             # GDELT news events
│   │   ├── eia_fetcher.py               # EIA energy prices
│   │   ├── gfw_fetcher.py               # Global Fishing Watch AIS data
│   │   ├── ofac_checker.py              # OFAC sanctions list
│   │   └── cache/                        # Cached data for offline mode
│   │       ├── prices.json
│   │       ├── news_events.json
│   │       └── vessel_positions.json
│   │
│   ├── knowledge_graph/                  # Neo4j knowledge graph
│   │   ├── __init__.py
│   │   ├── graph_client.py              # Neo4j connection manager
│   │   ├── schema.py                    # Node/relationship definitions
│   │   └── queries.py                   # Cypher queries
│   │
│   ├── models/                           # Data models
│   │   ├── __init__.py
│   │   ├── risk.py                      # Risk score models
│   │   ├── scenario.py                  # Scenario models
│   │   └── recommendation.py            # Recommendation models
│   │
│   └── utils/                            # Shared utilities
│       ├── __init__.py
│       ├── maritime_routing.py          # Maritime route calculations
│       └── constants.py                 # Global constants (SPR capacity, etc.)
│
├── frontend/                             # Next.js 14 frontend
│   ├── package.json                      # Node.js dependencies
│   ├── next.config.js
│   ├── tsconfig.json
│   ├── Dockerfile                        # Frontend container
│   │
│   ├── public/
│   │   └── favicon.ico
│   │
│   └── src/
│       ├── app/                          # Next.js App Router
│       │   ├── layout.tsx
│       │   ├── page.tsx                  # Dashboard home
│       │   └── globals.css
│       │
│       ├── components/
│       │   ├── Dashboard.tsx             # Main dashboard layout
│       │   ├── MapView.tsx               # Leaflet map container
│       │   ├── CorridorLines.tsx         # Shipping corridor overlays
│       │   ├── VesselMarkers.tsx         # Vessel position markers
│       │   ├── RiskHeatmap.tsx           # Risk heatmap overlay
│       │   ├── RerouteOverlay.tsx        # Alternative route visualization
│       │   ├── RiskScorePanel.tsx        # Current risk score display
│       │   ├── ScenarioModal.tsx         # "Simulate Scenario" modal
│       │   ├── ScenarioParameters.tsx    # Adjustable parameter sliders
│       │   ├── ResponseTimer.tsx         # Signal-to-recommendation timer
│       │   ├── RecommendationPanel.tsx   # Procurement recommendations
│       │   ├── ReservePanel.tsx          # SPR drawdown recommendations
│       │   └── MetricsSidebar.tsx        # Key metrics sidebar
│       │
│       ├── hooks/
│       │   ├── useRiskScore.ts           # Risk score polling hook
│       │   ├── useScenario.ts            # Scenario simulation hook
│       │   └── useVessels.ts             # Vessel position hook
│       │
│       ├── lib/
│       │   ├── api.ts                    # API client functions
│       │   └── constants.ts              # Frontend constants
│       │
│       └── types/
│           └── index.ts                  # TypeScript type definitions
│
├── data/                                 # Pre-cached demo data
│   ├── synthetic_vessels.json            # Pre-generated vessel positions
│   ├── historical_prices.json            # Historical Brent/WTI prices
│   ├── news_samples.json                 # Sample GDELT news events
│   └── suppliers.json                    # Supplier-route-refinery data
│
├── docs/                                 # Documentation
│   ├── RESEARCH_DOSSIER.md              # Phase 1 research
│   ├── PHASE2_PLAN.md                   # Phase 2 plan
│   └── PROJECT_STRUCTURE.md            # This file
│
└── scripts/                              # Helper scripts
    ├── setup.sh                          # Initial setup script
    ├── seed_kg.py                        # Seed Neo4j with sample data
    └── cache_data.py                     # Pre-cache API data
```

---

## Dependencies by Service

### Backend (Python)

```txt
# requirements.txt

# Core Framework
fastapi==0.109.0
uvicorn[standard]==0.27.0
pydantic==2.5.3

# AI Agents
langgraph==0.0.20
crewai==0.1.0
llama-index==0.10.0

# NLP
spacy==3.7.2
# Download model: python -m spacy download en_core_web_sm

# Knowledge Graph
neo4j==5.17.0
networkx==3.2.1  # Fallback if Neo4j fails

# Data Processing
numpy==1.26.3
pandas==2.1.4

# HTTP & API
httpx==0.26.0
requests==2.31.0

# Caching
redis==5.0.1
aiosqlite==0.19.0

# Utilities
python-dotenv==1.0.0
```

### Frontend (TypeScript/React)

```json
{
  "name": "prahari-frontend",
  "version": "1.0.0",
  "dependencies": {
    "next": "14.1.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "leaflet": "^1.9.4",
    "react-leaflet": "^4.2.1",
    "leaflet.heat": "^0.2.0",
    "@types/leaflet": "^1.9.8",
    "axios": "^1.6.5",
    "recharts": "^2.10.4",
    "lucide-react": "^0.303.0"
  },
  "devDependencies": {
    "typescript": "^5.3.3",
    "@types/node": "^20.11.5",
    "@types/react": "^18.2.48",
    "tailwindcss": "^3.4.1",
    "autoprefixer": "^10.4.17",
    "postcss": "^8.4.33"
  }
}
```

### Infrastructure

```yaml
# docker-compose.yml services:
services:
  neo4j:          # neo4j:latest (Community Edition)
  backend:        # Python FastAPI (builds from backend/)
  frontend:       # Next.js (builds from frontend/)
```

---

## Environment Variables (.env)

```bash
# Neo4j
NEO4J_URI=bolt://neo4j:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=prahari_password

# EIA API (get from https://www.eia.gov/opendata/register.php)
EIA_API_KEY=your_eia_api_key_here

# Global Fishing Watch (get from https://globalfishingwatch.org)
GFW_API_TOKEN=your_gfw_token_here

# GDELT (no key needed for basic access)
GDELT_BASE_URL=https://api.gdeltproject.org/api/v2

# App Settings
DEMO_MODE=true
CACHE_ENABLED=true
```

---

## Key Component Responsibilities

| Component | File | Responsibility |
|-----------|------|----------------|
| **Risk Agent** | `agents/risk_agent.py` | Fuses news, AIS, price signals → corridor risk score (PCA-based) |
| **Scenario Modeller** | `agents/scenario_modeller.py` | Kilian SVAR decomposition → cascading economic impacts |
| **Procurement Orchestrator** | `agents/procurement_orchestrator.py` | Ranks alternative routes/suppliers by cost/risk |
| **Reserve Agent** | `agents/reserve_agent.py` | Calculates optimal SPR drawdown schedule |
| **Neo4j Client** | `knowledge_graph/graph_client.py` | Manages supplier-route-risk-refinery relationships |
| **Data Fetchers** | `data/*.py` | Fetch from GDELT, EIA, GFW with caching fallback |
| **MapView** | `components/MapView.tsx` | Leaflet map with corridors, vessels, heatmap |
| **ScenarioModal** | `components/ScenarioModal.tsx` | Trigger simulation, show parameters, display results |

---

## Data Flow

```
1. Data Fetchers → Cache (SQLite/JSON)
2. Risk Agent reads cache → Calculates risk score
3. User clicks "Simulate" → Scenario Modeller runs
4. Scenario output → Procurement Orchestrator
5. Scenario output → Reserve Agent
6. All results → Frontend via API
7. Frontend renders on MapView + Panels
```

---

## Startup Order (Docker Compose)

1. **Neo4j** starts first (health check on port 7474)
2. **Backend** starts after Neo4j is healthy
3. **Frontend** starts last (depends on backend)

```bash
# Start everything
docker-compose up --build

# Access:
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# Neo4j Browser: http://localhost:7474
```

---

*Project structure for Prahari | ET AI Hackathon 2.0*
