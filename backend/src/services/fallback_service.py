import json
import os
from typing import Any, Optional
from datetime import datetime
from ..utils.logger import logger

class FallbackService:
    def __init__(self, cache_dir: str = "cache"):
        self.cache_dir = cache_dir
        os.makedirs(cache_dir, exist_ok=True)
    
    def get_cached_data(self, key: str) -> Optional[dict]:
        cache_file = os.path.join(self.cache_dir, f"{key}.json")
        if os.path.exists(cache_file):
            try:
                with open(cache_file, 'r') as f:
                    data = json.load(f)
                    logger.info(f"Cache hit for key: {key}")
                    return data
            except Exception as e:
                logger.error(f"Error reading cache for key {key}: {str(e)}")
        return None
    
    def set_cached_data(self, key: str, data: Any):
        cache_file = os.path.join(self.cache_dir, f"{key}.json")
        try:
            with open(cache_file, 'w') as f:
                json.dump(data, f, indent=2, default=str)
            logger.info(f"Cache set for key: {key}")
        except Exception as e:
            logger.error(f"Error writing cache for key {key}: {str(e)}")
    
    def get_with_fallback(self, key: str, fetch_func, *args, **kwargs) -> dict:
        cached_data = self.get_cached_data(key)
        if cached_data:
            return {
                "data": cached_data,
                "source": "cache",
                "timestamp": cached_data.get("timestamp", datetime.utcnow().isoformat()),
                "is_stale": True
            }
        
        try:
            fresh_data = fetch_func(*args, **kwargs)
            self.set_cached_data(key, fresh_data)
            return {
                "data": fresh_data,
                "source": "api",
                "timestamp": datetime.utcnow().isoformat(),
                "is_stale": False
            }
        except Exception as e:
            logger.error(f"API call failed for key {key}: {str(e)}")
            return {
                "data": None,
                "source": "error",
                "timestamp": datetime.utcnow().isoformat(),
                "error": str(e)
            }

fallback_service = FallbackService()