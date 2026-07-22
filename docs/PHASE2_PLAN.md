# Prahari - Phase 2: Comprehensive Technical Plan
## ET AI Hackathon 2.0 | 24-Hour Build Sprint

---

## 1. Finalized Architecture

### Overview
Prahari is a **live command-center prototype** that fuses geopolitical event signals, vessel tracking, and energy trade/price data into a continuously updated corridor risk score; simulates cascading impacts of disruption scenarios; and generates ranked, executable reroute and alternate-supplier recommendations.

### Architecture Diagram (6-Stage Pipeline)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           PRAHARI - SYSTEM ARCHITECTURE                     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                      │
│  │  GDELT News  │  │  EIA Energy  │  │  Global      │                      │
│  │  Feed        │  │  Prices      │  │  Fishing Watch│                      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘                      │
│         │                 │                 │                                │
│         ▼                 ▼                 ▼                                │
│  ┌─────────────────────────────────────────────────────────────────┐        │
│  │                   DATA INGESTION LAYER                          │        │
│  │  • News signal extraction (SpaCy NER)                          │        │
│  │  • Price data normalization                                     │        │
│  │  • AIS vessel density aggregation                               │        │
│  └─────────────────────────────┬───────────────────────────────────┘        │
│                                │                                            │
│                                ▼                                            │
│  ┌─────────────────────────────────────────────────────────────────┐        │
│  │              GEOPOLITICAL RISK INTELLIGENCE AGENT               │        │
│  │  • Multi-source signal fusion                                   │        │
│  │  • PCA-based corridor risk scoring                              │        │
│  │  • Bayesian anomaly detection                                   │        │
│  └─────────────────────────────┬───────────────────────────────────┘        │
│                                │                                            │
│           ┌────────────────────┼────────────────────┐                       │
│           ▼                    ▼                    ▼                        │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐             │
│  │ DISRUPTION      │  │ PROCUREMENT     │  │ STRATEGIC       │             │
│  │ SCENARIO        │  │ ORCHESTRATOR    │  │ RESERVE         │             │
│  │ MODELLER        │  │                 │  │ OPTIMISER       │             │
│  │                 │  │                 │  │                 │             │
│  │ • Kilian SVAR   │  │ • Route ranking │  │ • SPR drawdown  │             │
│  │ • Cascade model │  │ • Cost/risk     │  │ • Replenishment │             │
│  │ • Adjustable    │  │ • Cape of Good  │  │ • Trigger       │             │
│  │   parameters    │  │   Hope reroute  │  │   thresholds    │             │
│  └────────┬────────┘  └────────┬────────┘  └────────┬────────┘             │
│           │                    │                    │                        │
│           └────────────────────┼────────────────────┘                       │
│                                ▼                                            │
│  ┌─────────────────────────────────────────────────────────────────┐        │
│  │                 KNOWLEDGE GRAPH (Neo4j)                         │        │
│  │  • Supplier-Route-Risk-Refinery relationships                   │        │
│  │  • Chokepoint dependencies                                     │        │
│  │  • Sanctions mappings                                          │        │
│  └─────────────────────────────┬───────────────────────────────────┘        │
│                                │                                            │
│                                ▼                                            │
│  ┌─────────────────────────────────────────────────────────────────┐        │
│  │              DIGITAL TWIN DASHBOARD (Next.js + Leaflet)         │        │
│  │  • Interactive world map with corridors                         │        │
│  │  • Live/simulated vessel positions                              │        │
│  │  • Risk heatmap overlay                                         │        │
│  │  • Reroute visualization                                        │        │
│  │  • Response-time stopwatch                                      │        │
│  │  • "Simulate Scenario" button                                   │        │
│  └─────────────────────────────────────────────────────────────────┘        │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Exact Tech Stack (Justified by Research)

| Pipeline Stage | Tool | Justification |
|---------------|------|---------------|
| **Frontend UI** | Next.js 14 + React + TypeScript | Fast setup, excellent for interactive dashboards |
| **Map Visualization** | Leaflet + React-Leaflet + Leaflet.heat | Lightweight, production-proven for maritime viz |
| **Backend API** | FastAPI (Python) | High performance, async support, auto-docs |
| **Risk Intelligence Agent** | LangGraph + SpaCy | Complex state management, inspectable reasoning loops |
| **Scenario Modeller** | Python + NumPy + Pandas | Adjustable parameters, cascading calculations (Kilian SVAR) |
| **Procurement Orchestrator** | CrewAI | Fast multi-agent prototyping |
| **Reserve Optimiser** | Python calculator | Lightweight, explicit parameters |
| **Knowledge Graph** | Neo4j (Docker) | Industry standard, fast setup via Docker |
| **RAG Pipeline** | LlamaIndex | News/geopolitical intelligence ingestion |
| **Data: News Events** | GDELT Project API | Free, near real-time, global coverage |
| **Data: Energy Prices** | U.S. EIA API + OilPriceAPI | Official gov data, reliable |
| **Data: AIS Vessels** | Global Fishing Watch 4Wings API | Free, covers Persian Gulf |
| **Maritime Routing** | @arcnautical/maritime-routing | Chokepoint-aware, A* pathfinding |
| **Sanctions Check** | OFAC Sanctions List Service | Official, free JSON/CSV |
| **Deployment** | Docker Compose | All services in one command |

---

## 3. Hour-by-Hour Build Schedule (24 Hours, 4 People)

### Team Roles
| Role | Responsibility |
|------|----------------|
| **P1 - Backend Lead** | Data ingestion, Risk Agent, Scenario Modeller |
| **P2 - Agent Lead** | Procurement Orchestrator, Reserve Agent, CrewAI |
| **P3 - Frontend Lead** | Next.js dashboard, Leaflet map, UI/UX |
| **P4 - Data/KG Lead** | Neo4j setup, Knowledge Graph, RAG pipeline, data prep |

---

### Hour 0-2: Foundation (All Hands)
| Hour | Task | Owner |
|------|------|-------|
| 0-0.5 | Setup: Git repo, Docker Compose, project structure | All |
| 0.5-1 | Neo4j Docker setup + schema creation | P4 |
| 1-1.5 | Next.js + FastAPI skeleton | P3 + P1 |
| 1.5-2 | GDELT/EIA data ingestion scripts (cached data) | P1 + P4 |

### Hour 2-6: Core Pipeline (Parallel Work)
| Hour | Task | Owner |
|------|------|-------|
| 2-4 | **Risk Intelligence Agent** (LangGraph + SpaCy) | P1 |
| 2-4 | **Knowledge Graph population** (suppliers, routes, chokepoints) | P4 |
| 2-4 | **Dashboard skeleton** with Leaflet map + corridor lines | P3 |
| 2-4 | **Procurement Orchestrator** basic routing logic | P2 |
| 4-5 | **Scenario Modeller** - Kilian SVAR cascade model | P1 |
| 4-5 | **Map UI** - vessel markers, risk heatmap layer | P3 |
| 5-6 | **Reserve Agent** - SPR drawdown calculator | P2 |
| 5-6 | **RAG ingestion** - sample news articles into LlamaIndex | P4 |

### Hour 6-10: Integration & Refinement
| Hour | Task | Owner |
|------|------|-------|
| 6-7 | API integration: Frontend ↔ Backend | P3 + P1 |
| 7-8 | "Simulate Scenario" button trigger flow | P3 |
| 7-8 | Maritime routing integration (Cape of Good Hope reroute) | P4 |
| 8-9 | End-to-end pipeline test (signal → recommendation) | All |
| 9-10 | UI polish: risk colors, route animation, response timer | P3 |
| 9-10 | Scenario parameter UI (adjustable assumptions) | P1 |

### Hour 10-14: Demo Polish
| Hour | Task | Owner |
|------|------|-------|
| 10-11 | Demo scenario pre-caching (Hormuz closure data) | P4 |
| 11-12 | Error handling + fallback for API failures | P1 + P2 |
| 12-13 | Responsive design, dark theme, animations | P3 |
| 13-14 | End-to-end timing test + optimization | All |

### Hour 14-18: Testing & Reliability
| Hour | Task | Owner |
|------|------|-------|
| 14-15 | Full demo run-through + timing measurement | All |
| 15-16 | Fix any crashes, edge cases | P1 + P2 |
| 16-17 | Backup data caching (offline fallback) | P4 |
| 17-18 | Final UI polish + accessibility check | P3 |

### Hour 18-22: Documentation & Deliverables
| Hour | Task | Owner |
|------|------|-------|
| 18-19 | **Architecture Diagram** (Excalidraw/Draw.io) | P4 |
| 19-20 | **Presentation Deck** (Pitch deck with judging criteria mapping) | P1 |
| 20-21 | **Demo Video** script + recording | P2 + P3 |
| 21-22 | Q&A prep (common jury questions) | All |

### Hour 22-24: Final Prep
| Hour | Task | Owner |
|------|------|-------|
| 22-23 | Final demo rehearsal (2-minute run) | All |
| 23-24 | Emergency fixes, last-minute polish | All |

---

## 4. Demo Scenario Script (Second-by-Second)

### Setup (Pre-loaded State)
- Dashboard shows world map with corridors highlighted
- Current risk score: **42/100 (ELEVATED)** - baseline tension
- Live vessel positions visible in Persian Gulf
- Sidebar shows key metrics: Brent $78/bbl, 47 tankers transiting

### The Demo Flow

| Time | Action | What Happens on Screen |
|------|--------|----------------------|
| 0:00 | **Click "Simulate Scenario"** | Modal appears: "Strait of Hormuz Partial Closure" |
| 0:03 | **Select scenario** | Hormuz option selected, parameters shown |
| 0:05 | **Click "Execute Simulation"** | Timer starts: "0.00s" displayed prominently |
| 0:06-0:10 | **Risk Agent processes** | Risk score climbs: 42 → 67 → 89 → **94/100 (CRITICAL)** |
| 0:10-0:15 | **Scenario Modeller runs** | Cascading impacts appear: "Brent → $127/bbl" "Refinery stress: 34%" "GDP impact: -0.3%" |
| 0:15-0:20 | **Procurement Orchestrator** | Alternative routes appear on map: "Cape of Good Hope: +11 days" "West Africa: +8 days, 23% cost increase" |
| 0:20-0:25 | **Reserve Agent** | "SPR Drawdown: 1.2M bbl/day recommended" "Reserve depletes in 7.9 days" "Replenishment window: Day 45" |
| 0:25-0:30 | **Final recommendation** | "Complete response generated in **24.7 seconds**" |
| 0:30-0:45 | **Narrator explains** | Walk through each component, highlight the end-to-end pipeline |
| 0:45-1:00 | **Adjust parameters** | Show: "What if we increase SPR cover to 14 days?" → recalculate live |
| 1:00-1:15 | **Zoom into map** | Show vessel rerouting animation, risk heatmap overlay |
| 1:15-1:30 | **Business pitch** | "McKinsey found economies without this capability take 47 days longer to stabilize. Prahari reduces that to hours." |

### Key Metrics to Show
- **Response time:** < 30 seconds (signal → recommendation)
- **Scenario accuracy:** Explicit assumptions with adjustable parameters
- **Business value:** 47 days → hours reduction (from McKinsey stat)

---

## 5. Risk List & Fallbacks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| **GDELT API rate limit** | Medium | High | Pre-cache 30 days of news data; serve from local cache |
| **EIA API downtime** | Low | High | Cache latest prices in Redis/SQLite; update every hour |
| **Global Fishing Watch delay** | High | Medium | Use pre-downloaded vessel position data; update every 6hrs |
| **Neo4j connection failure** | Low | Medium | Docker health checks; fallback to in-memory NetworkX |
| **Maritime routing library errors** | Medium | Medium | Pre-compute all major port-to-port routes; cache GeoJSON |
| **LangGraph state corruption** | Low | High | Checkpoint every step; auto-restart from last checkpoint |
| **Frontend API timeout** | Medium | Medium | Show loading state; implement request timeout + retry |
| **Docker Compose conflicts** | Low | High | Test full stack before demo; have local-only fallback mode |
| **Team member unavailable** | Medium | High | Cross-train; P1 can handle P2's tasks if needed |
| **Demo day internet failure** | Medium | Critical | Full offline mode with cached data; no live API calls needed |

### Critical Fallback: Full Offline Mode
If ANY external API fails during demo:
1. All data served from pre-cached SQLite database
2. Neo4j pre-populated with all relationships
3. Maritime routes pre-computed and cached as GeoJSON
4. Demo runs entirely from local data

---

## 6. Deliverables Outline (Mapped to Judging Criteria)

### Working Prototype (Required)
- End-to-end pipeline: Data → Risk Score → Scenario → Recommendations
- Interactive dashboard with map visualization
- "Simulate Scenario" button with response-time stopwatch

### Architecture Diagram (Required)
- Tool: Excalidraw or Draw.io
- Shows all 6 pipeline stages
- Highlights data flow and component dependencies
- References research methodology (PCA, Kilian SVAR)

### Presentation Deck (Required)

| Slide | Content | Judging Criteria Addressed |
|-------|---------|---------------------------|
| 1 | Title + Team | - |
| 2 | Problem: India's 88% import dependency | Business Impact (25%) |
| 3 | Solution: Prahari overview | Innovation (25%) |
| 4 | Architecture diagram | Technical Excellence (20%) |
| 5 | Research methodology (PCA, Kilian SVAR, historical calibration) | Innovation + Technical Excellence |
| 6 | Live demo walkthrough | User Experience (15%) |
| 7 | Business impact: 47 days → hours | Business Impact (25%) |
| 8 | Scalability: other chokepoints/commodities | Scalability (15%) |
| 9 | Tech stack justification | Technical Excellence (20%) |
| 10 | Q&A prep | All |

### Demo Video (Required)
- Duration: 2-3 minutes
- Shows full simulation flow
- Highlights response-time metric
- Narrator explains business value

---

## Judging Criteria Mapping

| Criteria | Weight | How We Score |
|----------|--------|-------------|
| **Innovation** | 25% | First integrated pipeline spanning all 5 organizer sub-areas; research-backed methodology (PCA, Kilian SVAR) |
| **Business Impact** | 25% | 47-day → hours reduction; $5B+ annual disruption cost avoidance; McKinsey-backed value prop |
| **Technical Excellence** | 20% | Multi-agent system with inspectable reasoning; Knowledge Graph; cascading scenario model with explicit parameters |
| **Scalability** | 15% | Modular architecture; other chokepoints (Suez, Malacca); other commodities (LNG, coal) |
| **User Experience** | 15% | One-click simulation; plain-language recommendations; adjustable parameters; real-time visualization |

---

*Plan created for Prahari | ET AI Hackathon 2.0*
