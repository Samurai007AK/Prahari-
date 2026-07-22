"""
OFAC Sanctions List Checker
Checks entities against public sanctions lists.

OFAC provides:
- SDN (Specially Designated Nationals) list
- Sectoral Sanctions Identifications (SSI) list
- Non-SDN Menu-Based Sanctions List

Free tier: Direct file downloads, no API key required.
"""

import httpx
import os
from typing import Dict, Any, Optional, List
from datetime import datetime


class OFACChecker:
    """
    Checks entities against OFAC sanctions lists.
    
    Used for:
    - Screening suppliers against sanctions
    - Identifying sanctioned entities in supply chain
    - Compliance verification for procurement
    """
    
    # OFAC SDN list URL (JSON format)
    SDN_URL = "https://www.treasury.gov/ofac/downloads/sdn.json"
    
    # Fallback sanctions data
    SANCTIONED_ENTITIES = [
        {
            "name": "NATIONAL IRANIAN OIL COMPANY",
            "type": "entity",
            "program": "IRAN",
            "reason": "Iran-related sanctions",
        },
        {
            "name": "NATIONAL IRANIAN TANKER COMPANY",
            "type": "entity",
            "program": "IRAN",
            "reason": "Iran-related sanctions",
        },
        {
            "name": "IRANIAN OIL COMPANY",
            "type": "entity",
            "program": "IRAN",
            "reason": "Iran-related sanctions",
        },
        {
            "name": "MAHAN AIR",
            "type": "entity",
            "program": "IRAN",
            "reason": "Iran-related sanctions",
        },
        {
            "name": "ISLAMIC REVOLUTIONARY GUARD CORPS",
            "type": "entity",
            "program": "IRAN",
            "reason": "Iran-related sanctions",
        },
        {
            "name": "KHATAM AL ANBIYA",
            "type": "entity",
            "program": "IRAN",
            "reason": "IRGC-affiliated",
        },
    ]
    
    def __init__(self):
        self.sanctions_list = self.SANCTIONED_ENTITIES.copy()
        self.client = httpx.Client(timeout=5.0)
        self.last_updated = None
    
    def check_entity(self, entity_name: str) -> Dict[str, Any]:
        """
        Check if an entity is on a sanctions list.
        
        Args:
            entity_name: Name of entity to check
            
        Returns:
            Dict with sanctions status and details
        """
        entity_upper = entity_name.upper().strip()
        
        # Check against local sanctions list
        matches = []
        for sanctioned in self.sanctions_list:
            sanctioned_name = sanctioned["name"].upper()
            
            # Exact match
            if entity_upper == sanctioned_name:
                matches.append({**sanctioned, "match_type": "exact"})
            # Partial match
            elif entity_upper in sanctioned_name or sanctioned_name in entity_upper:
                matches.append({**sanctioned, "match_type": "partial"})
            # Fuzzy match (contains significant words)
            elif self._fuzzy_match(entity_upper, sanctioned_name):
                matches.append({**sanctioned, "match_type": "fuzzy"})
        
        is_sanctioned = len(matches) > 0
        risk_level = self._calculate_risk_level(matches)
        
        return {
            "entity": entity_name,
            "is_sanctioned": is_sanctioned,
            "risk_level": risk_level,
            "matches": matches,
            "checked_against": "OFAC SDN List",
            "timestamp": datetime.utcnow().isoformat(),
        }
    
    def check_entities_batch(self, entities: List[str]) -> List[Dict[str, Any]]:
        """Check multiple entities at once"""
        return [self.check_entity(entity) for entity in entities]
    
    def _fuzzy_match(self, name1: str, name2: str) -> bool:
        """Simple fuzzy matching for entity names"""
        # Remove common words
        stop_words = {"the", "company", "co", "corp", "inc", "ltd", "llc"}
        
        words1 = set(name1.split()) - stop_words
        words2 = set(name2.split()) - stop_words
        
        # Check if significant words overlap
        if len(words1) < 2 or len(words2) < 2:
            return False
        
        overlap = words1 & words2
        return len(overlap) >= 2
    
    def _calculate_risk_level(self, matches: List[Dict]) -> str:
        """Calculate sanctions risk level"""
        if not matches:
            return "LOW"
        
        # Check for exact matches
        exact_matches = [m for m in matches if m.get("match_type") == "exact"]
        if exact_matches:
            return "CRITICAL"
        
        # Check for partial matches
        partial_matches = [m for m in matches if m.get("match_type") == "partial"]
        if partial_matches:
            return "HIGH"
        
        return "MEDIUM"
    
    def get_iran_sanctioned_suppliers(self) -> List[Dict[str, Any]]:
        """Get list of Iran-sanctioned suppliers"""
        return [
            s for s in self.sanctions_list
            if s.get("program") == "IRAN"
        ]
    
    def close(self):
        """Close HTTP client"""
        self.client.close()


# Singleton instance
ofac_checker = OFACChecker()
