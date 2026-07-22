"""
GDELT Project Data Fetcher
Fetches global news events for geopolitical signal extraction.

GDELT provides:
- Global news events database (near real-time)
- Keyword filtering for energy/sanctions/shipping themes
- Event coding (actor, action, target, tone)

Free tier: Unlimited for research use, rate-limited by endpoint.
"""

import os
import httpx
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
import json


class GDELTFetcher:
    """
    Fetches geopolitical events from GDELT Project.
    
    Used to extract signals for the Risk Intelligence Agent:
    - News sentiment per corridor
    - Event frequency and severity
    - Keyword mentions (Hormuz, sanctions, tanker, etc.)
    """
    
    BASE_URL = "https://api.gdeltproject.org/api/v2"
    
    # Keywords for energy supply chain monitoring
    ENERGY_KEYWORDS = [
        "strait of hormuz",
        "persian gulf",
        "oil tanker",
        "crude oil",
        "opec",
        "sanctions iran",
        "houthi",
        "red sea shipping",
        "energy security",
        "oil supply",
    ]
    
    def __init__(self):
        self.base_url = os.getenv("GDELT_BASE_URL", self.BASE_URL)
        self.client = httpx.Client(timeout=5.0)
    
    def fetch_events(
        self,
        keywords: Optional[List[str]] = None,
        hours_back: int = 24,
        max_records: int = 100
    ) -> List[Dict[str, Any]]:
        """
        Fetch recent geopolitical events matching keywords.
        
        Args:
            keywords: Search keywords (defaults to energy supply chain keywords)
            hours_back: How many hours back to search
            max_records: Maximum records to return
        """
        keywords = keywords or self.ENERGY_KEYWORDS
        
        # Calculate time range
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(hours=hours_back)
        
        # Build query
        query = " OR ".join([f'"{kw}"' for kw in keywords])
        
        url = f"{self.base_url}/doc"
        params = {
            "query": query,
            "mode": "artlist",
            "maxrecords": max_records,
            "format": "json",
            "startdatetime": start_date.strftime("%Y%m%d%H%M%S"),
            "enddatetime": end_date.strftime("%Y%m%d%H%M%S"),
        }
        
        try:
            response = self.client.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            
            return self._parse_articles(data.get("articles", []))
        except Exception as e:
            print(f"GDELT fetch error: {e}")
            return self._get_fallback_data()
    
    def _parse_articles(self, articles: List[Dict]) -> List[Dict[str, Any]]:
        """Parse GDELT articles into structured signals"""
        signals = []
        
        for article in articles:
            # Calculate sentiment score from tone
            tone = float(article.get("tone", 0))
            sentiment = self._tone_to_sentiment(tone)
            
            # Count keyword matches
            title = article.get("title", "").lower()
            html = article.get("html", "").lower()
            combined_text = f"{title} {html}"
            
            keyword_matches = sum(1 for kw in self.ENERGY_KEYWORDS if kw in combined_text)
            
            signals.append({
                "source": "news",
                "type": "geopolitical",
                "title": article.get("title", "Unknown"),
                "url": article.get("url", ""),
                "tone": tone,
                "sentiment": sentiment,
                "keyword_matches": keyword_matches,
                "timestamp": article.get("seendate", datetime.utcnow().isoformat()),
                "domain": article.get("domain", "unknown"),
            })
        
        return signals
    
    def _tone_to_sentiment(self, tone: float) -> str:
        """Convert GDELT tone to sentiment category"""
        if tone > 2:
            return "positive"
        elif tone < -2:
            return "negative"
        else:
            return "neutral"
    
    def _get_fallback_data(self) -> List[Dict[str, Any]]:
        """Fallback data when API is unavailable"""
        return [
            {
                "source": "news",
                "type": "geopolitical",
                "title": "Strait of Hormuz tensions remain elevated",
                "url": "",
                "tone": -1.5,
                "sentiment": "negative",
                "keyword_matches": 3,
                "timestamp": datetime.utcnow().isoformat(),
                "domain": "fallback",
            },
            {
                "source": "news",
                "type": "geopolitical",
                "title": "Red Sea shipping disruptions continue",
                "url": "",
                "tone": -2.1,
                "sentiment": "negative",
                "keyword_matches": 2,
                "timestamp": datetime.utcnow().isoformat(),
                "domain": "fallback",
            },
        ]
    
    def close(self):
        """Close HTTP client"""
        self.client.close()


# Singleton instance
gdelt_fetcher = GDELTFetcher()
