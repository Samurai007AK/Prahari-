"""
NLP Entity Extractor using SpaCy
Extracts structured entities from unstructured news text.

Based on Caldara-Iacoviello GPR Index methodology:
- Keyword-filtered NLP for geopolitical risk signals
- Entity extraction for suppliers, locations, events
- Sentiment analysis for threat assessment
"""

import spacy
from typing import List, Dict, Any, Optional
from datetime import datetime, timezone


class NLPExtractor:
    """
    SpaCy-based NLP extractor for geopolitical news signals.
    
    Extracts:
    - Named entities (ORG, GPE, EVENT)
    - Energy-specific keywords
    - Sentiment/tone indicators
    - Threat level assessment
    """
    
    # Energy supply chain keywords
    ENERGY_KEYWORDS = [
        "strait of hormuz", "persian gulf", "oil tanker", "crude oil",
        "opec", "sanctions", "houthi", "red sea", "shipping",
        "energy security", "oil supply", "embargo", "blockade",
        "pipeline", "refinery", "petroleum", "lng", "natural gas",
    ]
    
    # Threat indicators
    THREAT_KEYWORDS = [
        "attack", "strike", "missile", "drone", "explosion",
        "closure", "blockade", "embargo", "sanctions", "war",
        "conflict", "tension", "threat", "risk", "crisis",
    ]
    
    def __init__(self):
        try:
            self.nlp = spacy.load("en_core_web_sm")
        except OSError:
            # Fallback if model not installed
            self.nlp = None
            print("Warning: SpaCy model not loaded, using keyword-based extraction")
    
    def extract_entities(self, text: str) -> Dict[str, Any]:
        """
        Extract entities and signals from text.
        
        Args:
            text: News article text
            
        Returns:
            Dict with entities, keywords, sentiment, threat_level
        """
        if self.nlp:
            return self._extract_with_spacy(text)
        else:
            return self._extract_with_keywords(text)
    
    def _extract_with_spacy(self, text: str) -> Dict[str, Any]:
        """Extract using SpaCy NLP pipeline"""
        doc = self.nlp(text)
        
        # Extract named entities
        entities = {
            "organizations": [],
            "locations": [],
            "events": [],
        }
        
        for ent in doc.ents:
            if ent.label_ == "ORG":
                entities["organizations"].append(ent.text)
            elif ent.label_ in ["GPE", "LOC"]:
                entities["locations"].append(ent.text)
            elif ent.label_ == "EVENT":
                entities["events"].append(ent.text)
        
        # Check for energy keywords
        text_lower = text.lower()
        energy_matches = [kw for kw in self.ENERGY_KEYWORDS if kw in text_lower]
        
        # Check for threat keywords
        threat_matches = [kw for kw in self.THREAT_KEYWORDS if kw in text_lower]
        
        # Simple sentiment based on keyword presence
        sentiment = self._calculate_sentiment(text_lower)
        
        # Threat level based on keyword density
        threat_level = self._calculate_threat_level(threat_matches, len(text.split()))
        
        return {
            "entities": entities,
            "energy_keywords": energy_matches,
            "threat_keywords": threat_matches,
            "sentiment": sentiment,
            "threat_level": threat_level,
            "timestamp": datetime.utcnow().isoformat(),
        }
    
    def _extract_with_keywords(self, text: str) -> Dict[str, Any]:
        """Fallback keyword-based extraction"""
        text_lower = text.lower()
        
        # Check for energy keywords
        energy_matches = [kw for kw in self.ENERGY_KEYWORDS if kw in text_lower]
        
        # Check for threat keywords
        threat_matches = [kw for kw in self.THREAT_KEYWORDS if kw in text_lower]
        
        # Simple sentiment
        sentiment = self._calculate_sentiment(text_lower)
        
        # Threat level
        threat_level = self._calculate_threat_level(threat_matches, len(text.split()))
        
        return {
            "entities": {"organizations": [], "locations": [], "events": []},
            "energy_keywords": energy_matches,
            "threat_keywords": threat_matches,
            "sentiment": sentiment,
            "threat_level": threat_level,
            "timestamp": datetime.utcnow().isoformat(),
        }
    
    def _calculate_sentiment(self, text: str) -> str:
        """Simple sentiment calculation based on keywords"""
        positive_words = ["increase", "rise", "gain", "improve", "stabilize"]
        negative_words = ["decrease", "fall", "drop", "decline", "crisis", "threat"]
        
        pos_count = sum(1 for w in positive_words if w in text)
        neg_count = sum(1 for w in negative_words if w in text)
        
        if neg_count > pos_count:
            return "negative"
        elif pos_count > neg_count:
            return "positive"
        else:
            return "neutral"
    
    def _calculate_threat_level(self, threat_keywords: List[str], word_count: int) -> str:
        """Calculate threat level based on keyword density"""
        if word_count == 0:
            return "low"
        
        density = len(threat_keywords) / word_count * 100
        
        if density > 2:
            return "critical"
        elif density > 1:
            return "high"
        elif density > 0.5:
            return "moderate"
        else:
            return "low"


# Singleton instance
nlp_extractor = NLPExtractor()
