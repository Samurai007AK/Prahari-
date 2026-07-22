from typing import Dict, Any, Optional
import asyncio
from datetime import datetime, timedelta
from collections import deque
from ..utils.logger import logger

class RateLimiter:
    def __init__(self):
        self._requests: Dict[str, deque] = {}
        self._max_requests_per_minute = 60
        self._lock = asyncio.Lock()
    
    async def check_rate_limit(self, user_id: str) -> bool:
        async with self._lock:
            now = datetime.utcnow()
            minute_ago = now - timedelta(minutes=1)
            
            if user_id not in self._requests:
                self._requests[user_id] = deque()
            
            while self._requests[user_id] and self._requests[user_id][0] < minute_ago:
                self._requests[user_id].popleft()
            
            if len(self._requests[user_id]) >= self._max_requests_per_minute:
                logger.warning(f"Rate limit exceeded for user: {user_id}", extra={
                    "requests_count": len(self._requests[user_id]),
                    "max_requests": self._max_requests_per_minute
                })
                return False
            
            self._requests[user_id].append(now)
            return True
    
    async def get_remaining_requests(self, user_id: str) -> int:
        async with self._lock:
            now = datetime.utcnow()
            minute_ago = now - timedelta(minutes=1)
            
            if user_id not in self._requests:
                return self._max_requests_per_minute
            
            while self._requests[user_id] and self._requests[user_id][0] < minute_ago:
                self._requests[user_id].popleft()
            
            return max(0, self._max_requests_per_minute - len(self._requests[user_id]))

class RequestQueue:
    def __init__(self):
        self._queue: asyncio.Queue = asyncio.Queue()
        self._processing = False
        self._max_concurrent = 10
        self._current_processing = 0
        self._lock = asyncio.Lock()
    
    async def enqueue(self, request_id: str, user_id: str, request_data: Dict[str, Any]):
        await self._queue.put({
            "request_id": request_id,
            "user_id": user_id,
            "data": request_data,
            "enqueued_at": datetime.utcnow()
        })
        logger.info(f"Request enqueued: {request_id}", extra={
            "queue_size": self._queue.qsize()
        })
    
    async def dequeue(self) -> Optional[Dict[str, Any]]:
        if self._queue.empty():
            return None
        return await self._queue.get()
    
    async def can_process(self) -> bool:
        async with self._lock:
            return self._current_processing < self._max_concurrent
    
    async def start_processing(self):
        async with self._lock:
            self._current_processing += 1
    
    async def stop_processing(self):
        async with self._lock:
            self._current_processing = max(0, self._current_processing - 1)
    
    def get_queue_size(self) -> int:
        return self._queue.qsize()
    
    def get_stats(self) -> Dict[str, Any]:
        return {
            "queue_size": self._queue.qsize(),
            "current_processing": self._current_processing,
            "max_concurrent": self._max_concurrent
        }

rate_limiter = RateLimiter()
request_queue = RequestQueue()