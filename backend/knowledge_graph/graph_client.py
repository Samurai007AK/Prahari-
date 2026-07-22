"""
Neo4j Knowledge Graph Client
Manages supplier-route-risk-refinery relationships.

Based on research:
- Knowledge Graphs for supply chain modeling
- Neo4j for graph-based queries and pathfinding
- Supplier-Route-Risk-Refinery relationship modeling
"""

from typing import List, Dict, Any, Optional
from datetime import datetime
import os

try:
    from neo4j import GraphDatabase
    NEO4J_AVAILABLE = True
except ImportError:
    NEO4J_AVAILABLE = False
    print("Warning: Neo4j driver not installed, using in-memory fallback")


class KnowledgeGraphClient:
    """
    Neo4j Knowledge Graph client for energy supply chain.
    
    Models:
    - Suppliers (crude oil sources)
    - Routes (shipping corridors)
    - Chokepoints (Hormuz, Suez, etc.)
    - Refineries (Indian refineries)
    - Risks (geopolitical, operational)
    - Sanctions (OFAC entities)
    
    Enables graph queries like:
    - "Find all refineries dependent on Hormuz corridor"
    - "Find alternative routes avoiding sanctioned suppliers"
    - "Calculate risk propagation through supply chain"
    """
    
    # Neo4j connection details
    DEFAULT_URI = "bolt://localhost:7687"
    DEFAULT_USER = "neo4j"
    DEFAULT_PASSWORD = "prahari_password"
    
    def __init__(self, uri: Optional[str] = None, user: Optional[str] = None, password: Optional[str] = None):
        self.uri = uri or os.getenv("NEO4J_URI", self.DEFAULT_URI)
        self.user = user or os.getenv("NEO4J_USER", self.DEFAULT_USER)
        self.password = password or os.getenv("NEO4J_PASSWORD", self.DEFAULT_PASSWORD)
        
        self.driver = None
        self._in_memory_graph = {}  # Fallback
        
        if NEO4J_AVAILABLE:
            try:
                self.driver = GraphDatabase.driver(self.uri, auth=(self.user, self.password))
                print(f"Connected to Neo4j at {self.uri}")
            except Exception as e:
                print(f"Neo4j connection failed: {e}. Using in-memory fallback.")
    
    def close(self):
        """Close the driver connection"""
        if self.driver:
            self.driver.close()
    
    def initialize_schema(self):
        """Initialize the knowledge graph schema"""
        if self.driver:
            with self.driver.session() as session:
                # Create constraints and indexes
                session.run("""
                    CREATE CONSTRAINT IF NOT EXISTS 
                    FOR (s:Supplier) REQUIRE s.id IS UNIQUE
                """)
                session.run("""
                    CREATE CONSTRAINT IF NOT EXISTS 
                    FOR (r:Route) REQUIRE r.id IS UNIQUE
                """)
                session.run("""
                    CREATE CONSTRAINT IF NOT EXISTS 
                    FOR (c:Chokepoint) REQUIRE c.id IS UNIQUE
                """)
                session.run("""
                    CREATE CONSTRAINT IF NOT EXISTS 
                    FOR (ref:Refinery) REQUIRE ref.id IS UNIQUE
                """)
                print("Neo4j schema initialized")
    
    def seed_demo_data(self):
        """Seed the knowledge graph with demo data for Prahari"""
        
        # Suppliers
        suppliers = [
            {"id": "saudi_aramco", "name": "Saudi Aramco", "country": "Saudi Arabia", "capacity_bpd": 12000000},
            {"id": "iraq_oil", "name": "Iraq Oil Ministry", "country": "Iraq", "capacity_bpd": 4500000},
            {"id": "uae_adnoc", "name": "ADNOC", "country": "UAE", "capacity_bpd": 4000000},
            {"id": "iran_nioc", "name": "NIOC", "country": "Iran", "capacity_bpd": 3800000, "sanctioned": True},
            {"id": "kuwait_kpc", "name": "KPC", "country": "Kuwait", "capacity_bpd": 2700000},
            {"id": "qatar_petroleum", "name": "QatarEnergy", "country": "Qatar", "capacity_bpd": 1800000},
            {"id": "nigeria_nnpc", "name": "NNPC", "country": "Nigeria", "capacity_bpd": 1500000},
            {"id": "angola_sonangol", "name": "Sonangol", "country": "Angola", "capacity_bpd": 1200000},
        ]
        
        # Chokepoints
        chokepoints = [
            {"id": "hormuz", "name": "Strait of Hormuz", "capacity_bpd": 21000000, "risk_level": "critical"},
            {"id": "suez", "name": "Suez Canal", "capacity_bpd": 5500000, "risk_level": "moderate"},
            {"id": "bab_el_mandeb", "name": "Bab el-Mandeb", "capacity_bpd": 6200000, "risk_level": "high"},
            {"id": "cape_good_hope", "name": "Cape of Good Hope", "capacity_bpd": 99999999, "risk_level": "low"},
        ]
        
        # Routes
        routes = [
            {"id": "hormuz_route", "name": "Hormuz Direct", "transit_days": 12, "cost_multiplier": 1.0},
            {"id": "cape_route", "name": "Cape of Good Hope", "transit_days": 35, "cost_multiplier": 1.23},
            {"id": "west_africa_route", "name": "West Africa Direct", "transit_days": 28, "cost_multiplier": 1.185},
        ]
        
        # Refineries (Indian)
        refineries = [
            {"id": "jamnagar", "name": "Jamnagar Refinery", "capacity_bpd": 1240000, "lat": 22.47, "lon": 70.06},
            {"id": "mumbai", "name": "Mumbai Refinery", "capacity_bpd": 530000, "lat": 19.07, "lon": 72.88},
            {"id": "chennai", "name": "Chennai Refinery", "capacity_bpd": 280000, "lat": 13.08, "lon": 80.27},
            {"id": "kochi", "name": "Kochi Refinery", "capacity_bpd": 310000, "lat": 9.93, "lon": 76.27},
            {"id": "paradip", "name": "Paradip Refinery", "capacity_bpd": 300000, "lat": 20.26, "lon": 86.68},
        ]
        
        # Create nodes
        for supplier in suppliers:
            self.create_node("Supplier", supplier)
        
        for chokepoint in chokepoints:
            self.create_node("Chokepoint", chokepoint)
        
        for route in routes:
            self.create_node("Route", route)
        
        for refinery in refineries:
            self.create_node("Refinery", refinery)
        
        # Create relationships
        # Suppliers -> Chokepoint (via Hormuz)
        self.create_relationship("Supplier", "saudi_aramco", "TRANSITS_THROUGH", "Chokepoint", "hormuz")
        self.create_relationship("Supplier", "iraq_oil", "TRANSITS_THROUGH", "Chokepoint", "hormuz")
        self.create_relationship("Supplier", "uae_adnoc", "TRANSITS_THROUGH", "Chokepoint", "hormuz")
        self.create_relationship("Supplier", "iran_nioc", "TRANSITS_THROUGH", "Chokepoint", "hormuz")
        self.create_relationship("Supplier", "kuwait_kpc", "TRANSITS_THROUGH", "Chokepoint", "hormuz")
        self.create_relationship("Supplier", "qatar_petroleum", "TRANSITS_THROUGH", "Chokepoint", "hormuz")
        
        # Suppliers -> Refineries
        self.create_relationship("Supplier", "saudi_aramco", "SUPPLIES_TO", "Refinery", "jamnagar")
        self.create_relationship("Supplier", "saudi_aramco", "SUPPLIES_TO", "Refinery", "mumbai")
        self.create_relationship("Supplier", "iraq_oil", "SUPPLIES_TO", "Refinery", "jamnagar")
        self.create_relationship("Supplier", "uae_adnoc", "SUPPLIES_TO", "Refinery", "chennai")
        
        # Routes -> Chokepoints (AVOIDS relationships - which chokepoints each route avoids)
        # Cape of Good Hope route avoids Hormuz
        self.create_relationship("Route", "cape_route", "AVOIDS", "Chokepoint", "hormuz")
        # West Africa route avoids Hormuz
        self.create_relationship("Route", "west_africa_route", "AVOIDS", "Chokepoint", "hormuz")
        # Routes that transit through chokepoints
        self.create_relationship("Route", "hormuz_route", "TRANSITS_THROUGH", "Chokepoint", "hormuz")
        self.create_relationship("Route", "cape_route", "TRANSITS_THROUGH", "Chokepoint", "cape_good_hope")
        
        print(f"Seeded {len(suppliers)} suppliers, {len(chokepoints)} chokepoints, {len(routes)} routes, {len(refineries)} refineries")
    
    def create_node(self, label: str, properties: Dict[str, Any]):
        """Create a node in the knowledge graph"""
        if self.driver:
            with self.driver.session() as session:
                query = f"MERGE (n:{label} {{id: $props.id}}) SET n += $props RETURN n"
                session.run(query, props=properties)
        else:
            # In-memory fallback
            key = f"{label}:{properties.get('id', 'unknown')}"
            self._in_memory_graph[key] = {"label": label, **properties}
    
    def create_relationship(self, from_label: str, from_id: str, rel_type: str, to_label: str, to_id: str):
        """Create a relationship between two nodes"""
        if self.driver:
            with self.driver.session() as session:
                query = f"""
                    MATCH (a:{from_label} {{id: $from_id}})
                    MATCH (b:{to_label} {{id: $to_id}})
                    CREATE (a)-[:{rel_type}]->(b)
                    RETURN a, b
                """
                session.run(query, from_id=from_id, to_id=to_id)
        else:
            # In-memory fallback
            rel_key = f"{from_label}:{from_id}->{rel_type}->{to_label}:{to_id}"
            self._in_memory_graph[rel_key] = {"type": rel_type}
    
    def find_dependent_refineries(self, chokepoint_id: str) -> List[Dict[str, Any]]:
        """Find all refineries dependent on a specific chokepoint"""
        if self.driver:
            with self.driver.session() as session:
                query = """
                    MATCH (s:Supplier)-[:TRANSITS_THROUGH]->(c:Chokepoint {id: $chokepoint_id})
                    MATCH (s)-[:SUPPLIES_TO]->(r:Refinery)
                    RETURN DISTINCT r.name as refinery, r.capacity_bpd as capacity_bpd
                """
                result = session.run(query, chokepoint_id=chokepoint_id)
                return [dict(record) for record in result]
        else:
            # In-memory fallback - return demo data
            return [
                {"refinery": "Jamnagar Refinery", "capacity_bpd": 1240000},
                {"refinery": "Mumbai Refinery", "capacity_bpd": 530000},
            ]
    
    def find_alternative_routes(self, avoid_chokepoint_id: str) -> List[Dict[str, Any]]:
        """Find routes that avoid a specific chokepoint"""
        if self.driver:
            with self.driver.session() as session:
                query = """
                    MATCH (r:Route)-[:AVOIDS]->(c:Chokepoint {id: $chokepoint_id})
                    RETURN r.name as route, r.transit_days as transit_days, r.cost_multiplier as cost_multiplier
                """
                result = session.run(query, chokepoint_id=avoid_chokepoint_id)
                return [dict(record) for record in result]
        else:
            # In-memory fallback
            return [
                {"route": "Cape of Good Hope", "transit_days": 35, "cost": 1.23},
                {"route": "West Africa Direct", "transit_days": 28, "cost": 1.185},
            ]
    
    def get_graph_stats(self) -> Dict[str, Any]:
        """Get knowledge graph statistics"""
        if self.driver:
            with self.driver.session() as session:
                result = session.run("MATCH (n) RETURN labels(n)[0] as label, count(n) as count")
                stats = {record["label"]: record["count"] for record in result}
                
                rel_result = session.run("MATCH ()-[r]->() RETURN type(r) as type, count(r) as count")
                rel_stats = {record["type"]: record["count"] for record in rel_result}
                
                return {"nodes": stats, "relationships": rel_stats}
        else:
            return {"nodes": {"in_memory": len(self._in_memory_graph)}, "relationships": {}}


# Singleton instance
knowledge_graph = KnowledgeGraphClient()
