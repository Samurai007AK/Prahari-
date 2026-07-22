from typing import Dict, Any, List, Optional
from datetime import datetime
import threading
from collections import defaultdict
from ..utils.logger import logger

class ThreadSafeRequestStorage:
    def __init__(self):
        self._storage: Dict[str, Dict[str, Any]] = defaultdict(dict)
        self._lock = threading.RLock()
    
    def add_request(self, request_id: str, user_id: str, request_data: Dict[str, Any]):
        with self._lock:
            self._storage[user_id][request_id] = {
                **request_data,
                "id": request_id,
                "request_id": request_id,
                "created_at": datetime.utcnow().isoformat(),
                "status": "pending"
            }
            logger.info(f"Request stored: {request_id}", extra={
                "user_id": user_id,
                "storage_size": len(self._storage[user_id])
            })
    
    def get_request(self, request_id: str, user_id: str) -> Optional[Dict[str, Any]]:
        with self._lock:
            req = self._storage[user_id].get(request_id)
            return req.copy() if req else None
    
    def list_requests(self, user_id: str, skip: int = 0, limit: int = 10) -> List[Dict[str, Any]]:
        with self._lock:
            requests = [r.copy() for r in self._storage[user_id].values()]
            return requests[skip:skip + limit]
    
    def update_request(self, request_id: str, user_id: str, updates: Dict[str, Any]):
        with self._lock:
            if request_id in self._storage[user_id]:
                self._storage[user_id][request_id].update(updates)
                logger.info(f"Request updated: {request_id}", extra={
                    "user_id": user_id,
                    "updates": list(updates.keys())
                })
    
    def delete_request(self, request_id: str, user_id: str):
        with self._lock:
            if request_id in self._storage[user_id]:
                del self._storage[user_id][request_id]
                logger.info(f"Request deleted: {request_id}", extra={
                    "user_id": user_id
                })
    
    def get_user_stats(self, user_id: str) -> Dict[str, Any]:
        with self._lock:
            requests = self._storage[user_id]
            return {
                "total_requests": len(requests),
                "pending": sum(1 for r in requests.values() if r.get("status") == "pending"),
                "processing": sum(1 for r in requests.values() if r.get("status") == "processing"),
                "completed": sum(1 for r in requests.values() if r.get("status") == "completed"),
                "failed": sum(1 for r in requests.values() if r.get("status") == "failed")
            }

request_storage = ThreadSafeRequestStorage()