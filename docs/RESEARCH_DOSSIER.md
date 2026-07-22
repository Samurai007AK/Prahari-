# Prahari - Research Dossier
## ET AI Hackathon 2.0 | AI-Driven Energy Supply Chain Resilience

---

## Part A: Research Papers & Methodological Foundations

### 1. Composite Supply-Chain Risk Index Construction

**Source: New York Fed Global Supply Chain Pressure Index (GSCPI)**

The GSCPI uses **Principal Components Analysis (PCA)** to distill 27 heterogeneous variables into a single index. Variables are standardized as Z-scores before processing to ensure comparability across different units (freight dollars vs. survey days).

**Architecture Justification:** We adapt this PCA methodology for the **Corridor Risk Score**. Instead of 27 global variables, we use corridor-specific signals:
- Operational: AIS tanker volume, port congestion, AIS spoofing frequency (HIGH weight - leading indicator)
- Market: War-risk insurance premiums, bunker fuel price spreads (MEDIUM weight)
- Geopolitical: News sentiment, diplomatic statements (MEDIUM weight)

**Formula:**
```
Risk Score = Σ(W_op × Z_op) + (W_mkt × Z_mkt) + (W_gpr × Z_gpr)
```

**Bayesian Anomaly Detection:** Flag deviations from seasonal baseline to trigger early-warning alerts.

---

**Source: Caldara-Iacoviello Geopolitical Risk (GPR) Index**

Uses NLP to count news articles containing keywords related to geopolitical risk. For energy-specific applications, researchers filter with industry keywords (e.g., "IRGC," "tanker seizure," "sanctions").

**Architecture Justification:** Powers the **Geopolitical Risk Intelligence Agent's** news signal extraction. We apply keyword-filtered NLP to count and weight relevant articles per corridor.

---

### 2. Oil Price Shock Decomposition

**Source: Kilian (2009) - "Not All Oil Price Shocks Are Alike" (American Economic Review)**

Structural VAR decomposition into three orthogonal components:
1. **Oil Supply Shocks** - Changes in global oil production (OPEC output)
2. **Aggregate Demand Shocks** - Shocks to global industrial commodity demand
3. **Oil-Specific (Precautionary) Demand Shocks** - Market uncertainty about future supply

**Architecture Justification:** This is the **core methodology for the Disruption Scenario Modeller**. Our modeller decomposes a Hormuz disruption into:
- Physical supply reduction (supply shock)
- Cascading demand pressure (demand shock)
- Market panic/speculation (precautionary demand shock)

---

**Source: Hamilton (1983) - "Oil and the Macroeconomy since World War II" (Journal of Political Economy)**

Introduced the **Net Oil Price Increase (NOPI)** methodology - filters price spikes that are merely corrections by comparing current prices to the peak of the previous 1-3 years. Demonstrates asymmetric effects (price increases hurt more than decreases help).

**Architecture Justification:** Used to calculate **net price impact** in scenario modeller - ensures we don't double-count baseline price movements when modelling disruption effects.

---

### 3. Cascading Impact Quantification (India-Specific)

**Transmission Mechanisms:**

| Impact Channel | Formula/Metric |
|----------------|----------------|
| GDP Elasticity | $10/bbl oil increase → 0.25-0.5% GDP reduction |
| Inflation (WPI) | 10% oil price increase → 0.5-0.8% WPI increase |
| Current Account | $1/bbl increase → INR 10,000-12,000 crore annual import bill increase |
| Retail Price | Price ∝ (Crude + Freight) × (1/Exchange Rate) + Taxes |
| SPR Cover | India: ~9.5 days national consumption |

**Architecture Justification:** These coefficients are embedded as **explicit, adjustable parameters** in the Scenario Modeller - a direct evaluation criterion.

---

### 4. Historical Case Studies for Calibration

#### A. Strait of Hormuz (2019-2026)
- **Capacity:** ~20-21 million bpd transit (~20% global consumption)
- **2025 US-Iran Standoff:** Brent crude spiked 8%+ in single session; rose from ~$70 to ~$120/bbl at peak
- **June 22, 2025:** Brent +5%, hitting $81/bbl after US strikes on Iranian nuclear infrastructure
- **June 23, 2025:** Prices retreated 7.2% ($71.48) as tankers remained operational
- **Key Insight:** Markets react to *credible threat*, not just physical closure

#### B. 2021 Suez Canal Blockage (Ever Given)
- **Duration:** 6.5 days (March 23-29, 2021)
- **Trade Held Up:** ~$9.6 billion/day in goods
- **Global Cost:** $6-10 billion/week
- **Revenue Loss:** $14-15M/day in transit fees
- **Recovery Lag:** Backlog of ~450 vessels took weeks to clear
- **Key Insight:** Pure logistics disruption has manageable short-term impact but cascading recovery

#### C. Red Sea Disruptions (Houthi Attacks, 2023-2026)
- **Rerouting:** Majority of vessels divert via Cape of Good Hope
- **Transit Time Impact:** +10-15 days to Asia-Europe voyages
- **Cost Increases:** Elevated fuel consumption, war-risk insurance premiums skyrocketed
- **Capacity Effect:** Extended transits effectively reduce global shipping capacity
- **Key Insight:** Sustained area-denial has structural cost inflation effects

---

### 5. LLM Agent Reasoning Patterns

**Source: LangGraph / CrewAI Agent Architecture Patterns**

For inspectable, defensible agent reasoning:
- **ReAct Pattern:** Reasoning-then-acting loops with explicit thought/action/observation cycles
- **Tool-Using Agents:** Each agent has defined tools, produces structured outputs
- **State Management:** Graph-based workflows allow checkpointing and replay

**Architecture Justification:** We use **LangGraph** for the Risk Intelligence Agent (complex state management) and **CrewAI** for the Procurement Orchestrator (role-based multi-agent coordination). Each agent produces structured, auditable outputs for jury inspection.

---

## Part B: Open-Source Tools & Data Sources

### 1. Maritime Routing Library

| Tool | Status | Recommendation |
|------|--------|----------------|
| **@arcnautical/maritime-routing** | ✅ Active (2026) | **PRIMARY CHOICE** |
| searoute-js | ❌ Unmaintained since 2020 | Rejected |

**Why @arcnautical/maritime-routing:**
- Production-grade TypeScript library with A* ocean pathfinding
- Land avoidance built-in
- Weather-aware ETA calculations
- **Chokepoint awareness** (Suez, Panama, Malacca)
- Database of 510+ ports
- EEZ transit analysis

**Fallback:** Cache computed routes as GeoJSON files - paths between major ports are consistent.

---

### 2. AIS Vessel Tracking Data

| Source | Data Type | Update Frequency | Cost |
|--------|-----------|------------------|------|
| **Global Fishing Watch 4Wings API** | Vessel presence/density | ~96hr delay | Free |
| MarineTraffic | Live AIS | Real-time | Paid (expensive) |
| VesselFinder | Live AIS | Real-time | Paid |

**Primary Choice: Global Fishing Watch**
- High-accuracy, free source for vessel density/corridor analysis
- Covers Persian Gulf region
- Reliable for research and aggregated traffic analysis

**Fallback:** Pre-downloaded historical datasets for demo reliability.

---

### 3. Energy Trade & Commodity Price Data

| Source | Data Type | Reliability |
|--------|-----------|-------------|
| **U.S. EIA (Energy Information Administration)** | Brent/WTI prices, import/export volumes | Excellent (gov official) |
| **OilPriceAPI** | Live Brent/WTI prices | Good (free trial available) |
| EMBER Energy | Global energy data | Good |

**Primary Choice: U.S. EIA**
- Official government data, extremely reliable
- Bulk downloads and comprehensive historical APIs
- Covers crude import volumes by country/port

**Fallback:** Local caching layer - if API returns 429/5xx, serve "last known good" price from cache.

---

### 4. Geopolitical News/Sanctions Data

| Source | Type | Cost | Update Frequency |
|--------|------|------|------------------|
| **OFAC Sanctions List Service** | Official sanctions lists | Free | Regular |
| **GDELT Project** | Global news events database | Free | Near real-time |
| **Sanctions.network** | OFAC/UN/EU screening API | Free | Regular |

**Primary Choice:**
- **GDELT** for geopolitical event signals (daily updates, keyword filtering)
- **OFAC SLS** for sanctions list checking

---

### 5. Agent Orchestration Framework

| Framework | Best For | Demo Speed | Production Quality |
|-----------|----------|------------|-------------------|
| **LangGraph** | Complex stateful agents | Medium | High |
| **CrewAI** | Role-based workflows | Fast | Medium |

**Recommendation: Hybrid Approach**
- **LangGraph** for Risk Intelligence Agent (complex state management, loops)
- **CrewAI** for Procurement Orchestrator (multi-agent coordination, fast prototyping)

---

### 6. Knowledge Graph

| Solution | Setup Time | Scalability | Recommendation |
|----------|------------|-------------|----------------|
| **Neo4j (Docker)** | ~30 min | High | **PRIMARY CHOICE** |
| NetworkX (Python) | ~5 min | Low (in-memory) | Prototype only |

**Neo4j Schema:**
```
(:Supplier)-[:SUPPLIES_TO]->(:Refinery)
(:Route)-[:TRANSITS_THROUGH]->(:Chokepoint)
(:Chokepoint)-[:HAS_RISK]->(:RiskLevel)
(:Supplier)-[:SUBJECT_TO]->(:Sanction)
```

---

### 7. RAG & NLP Stack

| Tool | Purpose | Setup Time |
|------|---------|------------|
| **LlamaIndex** | RAG pipeline + GraphRAG | ~2 hrs |
| **SpaCy** | NER for news extraction | ~30 min |
| **Hugging Face Transformers** | Advanced NER (fallback) | ~1 hr |

**Primary:** LlamaIndex for RAG + SpaCy for initial NER

---

### 8. Dashboard/Visualization

| Tool | Best For | Recommendation |
|------|----------|----------------|
| **Next.js + React** | Full-stack web app | **PRIMARY** |
| **Leaflet** | Lightweight map rendering | **PRIMARY** |
| **deck.gl** | Large-scale geospatial viz | Advanced option |

**Primary:** Next.js with Leaflet for map-based dashboard (route overlays, heatmap, vessel markers)

---

## Summary: Tech Stack Decision Matrix

| Pipeline Stage | Tool | Justification |
|---------------|------|---------------|
| **Data Ingestion** | EIA API + GDELT + GFW 4Wings | Free, reliable, covers all data types |
| **Risk Scoring Agent** | LangGraph + SpaCy + Neo4j | Complex state, NER, knowledge graph |
| **Scenario Modeller** | Python + NumPy + Pandas | Adjustable parameters, cascading calculations |
| **Procurement Orchestrator** | CrewAI | Multi-agent coordination, fast prototyping |
| **Reserve Agent** | Python calculator | Lightweight, explicit parameters |
| **Digital Twin UI** | Next.js + Leaflet + Leaflet.heat | Interactive map, route visualization |
| **Knowledge Graph** | Neo4j (Docker) | Supplier-route-risk-refinery relationships |
| **RAG Pipeline** | LlamaIndex | News/geopolitical intelligence ingestion |

---

## Demo-Day Reliability Strategy

1. **Pre-cache all data** that depends on external APIs
2. **Use local datasets** for historical AIS vessel positions
3. **Neo4j runs locally** in Docker - no cloud dependency
4. **Fallback for every API** - serve cached data on failure
5. **Test end-to-end pipeline** before demo - "demonstrated end-to-end response time" is scored

---

*Research compiled for ET AI Hackathon 2.0 | Prahari Project*
