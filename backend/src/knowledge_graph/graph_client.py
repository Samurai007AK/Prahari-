from neo4j import GraphDatabase
from typing import Optional
import os
from dotenv import load_dotenv

load_dotenv()

class Neo4jClient:
    def __init__(self):
        self.uri = os.getenv("NEO4J_URI", "bolt://localhost:7687")
        self.user = os.getenv("NEO4J_USER", "neo4j")
        self.password = os.getenv("NEO4J_PASSWORD", "prahari_password")
        self.driver = None
    
    def connect(self):
        self.driver = GraphDatabase.driver(self.uri, auth=(self.user, self.password))
        return self.driver
    
    def close(self):
        if self.driver:
            self.driver.close()
    
    def execute_query(self, query: str, parameters: Optional[dict] = None):
        with self.driver.session() as session:
            result = session.run(query, parameters or {})
            return [record.data() for record in result]
    
    def create_constraints(self):
        constraints = [
            "CREATE CONSTRAINT request_id IF NOT EXISTS FOR (r:Request) REQUIRE r.id IS UNIQUE",
            "CREATE CONSTRAINT result_id IF NOT EXISTS FOR (res:Result) REQUIRE res.id IS UNIQUE",
            "CREATE CONSTRAINT user_id IF NOT EXISTS FOR (u:User) REQUIRE u.id IS UNIQUE",
        ]
        for constraint in constraints:
            self.execute_query(constraint)
    
    def create_indexes(self):
        indexes = [
            "CREATE INDEX request_status IF NOT EXISTS FOR (r:Request) ON (r.status)",
            "CREATE INDEX request_timestamp IF NOT EXISTS FOR (r:Request) ON (r.created_at)",
            "CREATE INDEX result_request_id IF NOT EXISTS FOR (res:Result) ON (res.request_id)",
        ]
        for index in indexes:
            self.execute_query(index)

neo4j_client = Neo4jClient()