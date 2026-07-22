"""
U.S. Energy Information Administration (EIA) Data Fetcher
Fetches energy prices, crude import/export volumes, and refinery data.

EIA provides:
- Brent/WTI crude oil spot prices
- Crude oil import/export volumes by country
- Refinery utilization data
- Petroleum product prices

Free tier: Requires API key (registered).
"""

import os
import httpx
from typing import Dict, Any, Optional, List
from datetime import datetime, timedelta
import json


class EIAFetcher:
    """
    Fetches energy data from U.S. EIA API.
    
    Used for:
    - Real-time Brent/WTI price feeds
    - Historical price data for scenario calibration
    - Import volume data for supply chain modeling
    """
    
    BASE_URL = "https://api.eia.gov/v2"
    
    # Product codes for crude oil
    PRODUCT_CODES = {
        "brent": "EPMRB",      # Brent crude spot price
        "wti": "EPM0",         # WTI Cushing spot price
        "dubai": "EPMIR",      # Dubai crude spot price
    }
    
    # Duoarea codes
    DUOAREA_CODES = {
        "us": "NUS",
        "europe": "NLEU",
        "asia": "NMA",
    }
    
    def __init__(self):
        self.api_key = os.getenv("EIA_API_KEY", "")
        self.base_url = self.BASE_URL
        self.client = httpx.Client(timeout=5.0)
    
    def fetch_spot_prices(
        self,
        product: str = "brent",
        periods: int = 12
    ) -> Dict[str, Any]:
        """
        Fetch spot prices for a crude oil product.
        
        Args:
            product: Product code (brent, wti, dubai)
            periods: Number of periods to fetch
        """
        if not self.api_key:
            return self._get_fallback_prices()
        
        product_code = self.PRODUCT_CODES.get(product, "EPMRB")
        
        url = f"{self.base_url}/petroleum/pri/spt/data/"
        params = {
            "api_key": self.api_key,
            "frequency": "monthly",
            "data[0]": "value",
            "facets[product][]": product_code,
            "facets[duoarea][]": "NUS",
            "sort[0][column]": "period",
            "sort[0][direction]": "desc",
            "length": str(periods),
        }
        
        try:
            response = self.client.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            
            return self._parse_prices(data)
        except Exception as e:
            print(f"EIA fetch error: {e}")
            return self._get_fallback_prices()
    
    def fetch_import_volumes(
        self,
        country: str = "saudi_arabia",
        periods: int = 12
    ) -> Dict[str, Any]:
        """
        Fetch crude oil import volumes by country.
        """
        if not self.api_key:
            return self._get_fallback_imports()
        
        url = f"{self.base_url}/petroleum/imports/cntyp/data/"
        params = {
            "api_key": self.api_key,
            "frequency": "monthly",
            "data[0]": "value",
            "facets[partner][]": country.upper(),
            "sort[0][column]": "period",
            "sort[0][direction]": "desc",
            "length": str(periods),
        }
        
        try:
            response = self.client.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            
            return self._parse_imports(data)
        except Exception as e:
            print(f"EIA import fetch error: {e}")
            return self._get_fallback_imports()
    
    def _parse_prices(self, data: Dict) -> Dict[str, Any]:
        """Parse EIA price data"""
        response_data = data.get("response", {})
        records = response_data.get("data", [])
        
        if not records:
            return self._get_fallback_prices()
        
        # Get most recent price
        latest = records[0] if records else {}
        
        return {
            "product": "Brent Crude",
            "latest_price": float(latest.get("value", 78.50)),
            "period": latest.get("period", "2026-01"),
            "currency": "USD",
            "unit": "dollars per barrel",
            "history": [
                {
                    "period": r.get("period"),
                    "value": float(r.get("value", 0))
                }
                for r in records[:6]
            ],
            "timestamp": datetime.utcnow().isoformat(),
        }
    
    def _parse_imports(self, data: Dict) -> Dict[str, Any]:
        """Parse EIA import data"""
        response_data = data.get("response", {})
        records = response_data.get("data", [])
        
        if not records:
            return self._get_fallback_imports()
        
        return {
            "country": "Saudi Arabia",
            "latest_volume": float(records[0].get("value", 0)),
            "period": records[0].get("period", "2026-01"),
            "unit": "thousand barrels per day",
            "history": [
                {
                    "period": r.get("period"),
                    "value": float(r.get("value", 0))
                }
                for r in records[:6]
            ],
            "timestamp": datetime.utcnow().isoformat(),
        }
    
    def _get_fallback_prices(self) -> Dict[str, Any]:
        """Fallback price data when API is unavailable"""
        return {
            "product": "Brent Crude",
            "latest_price": 78.50,
            "period": "2026-01",
            "currency": "USD",
            "unit": "dollars per barrel",
            "history": [
                {"period": "2026-01", "value": 78.50},
                {"period": "2025-12", "value": 76.20},
                {"period": "2025-11", "value": 74.80},
                {"period": "2025-10", "value": 72.10},
                {"period": "2025-09", "value": 73.50},
                {"period": "2025-08", "value": 71.90},
            ],
            "timestamp": datetime.utcnow().isoformat(),
            "source": "fallback",
        }
    
    def _get_fallback_imports(self) -> Dict[str, Any]:
        """Fallback import data when API is unavailable"""
        return {
            "country": "Saudi Arabia",
            "latest_volume": 1042.0,
            "period": "2026-01",
            "unit": "thousand barrels per day",
            "history": [
                {"period": "2026-01", "value": 1042.0},
                {"period": "2025-12", "value": 1028.0},
                {"period": "2025-11", "value": 995.0},
                {"period": "2025-10", "value": 1012.0},
                {"period": "2025-09", "value": 978.0},
                {"period": "2025-08", "value": 956.0},
            ],
            "timestamp": datetime.utcnow().isoformat(),
            "source": "fallback",
        }
    
    def close(self):
        """Close HTTP client"""
        self.client.close()


# Singleton instance
eia_fetcher = EIAFetcher()
