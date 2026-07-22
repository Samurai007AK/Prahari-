import threading
from typing import Dict, Any, Optional
from datetime import datetime, timedelta
from ..utils.logger import logger

class TimeoutHandler:
    def __init__(self):
        self._active_tasks: Dict[str, datetime] = {}
        self._timeout_duration = timedelta(minutes=5)
        self._lock = threading.RLock()
    
    def register_task(self, task_id: str):
        with self._lock:
            self._active_tasks[task_id] = datetime.utcnow()
            logger.info(f"Task registered for timeout monitoring: {task_id}")
    
    def unregister_task(self, task_id: str):
        with self._lock:
            if task_id in self._active_tasks:
                del self._active_tasks[task_id]
                logger.info(f"Task unregistered from timeout monitoring: {task_id}")
    
    def check_timeout(self, task_id: str) -> bool:
        with self._lock:
            if task_id not in self._active_tasks:
                return False
            
            start_time = self._active_tasks[task_id]
            elapsed = datetime.utcnow() - start_time
            
            if elapsed > self._timeout_duration:
                logger.warning(f"Task timeout detected: {task_id}", extra={
                    "elapsed_seconds": elapsed.total_seconds(),
                    "timeout_seconds": self._timeout_duration.total_seconds()
                })
                return True
            return False
    
    def get_elapsed_time(self, task_id: str) -> Optional[float]:
        with self._lock:
            if task_id not in self._active_tasks:
                return None
            start_time = self._active_tasks[task_id]
            return (datetime.utcnow() - start_time).total_seconds()
    
    def get_remaining_time(self, task_id: str) -> Optional[float]:
        with self._lock:
            elapsed = self.get_elapsed_time(task_id)
            if elapsed is None:
                return None
            return max(0, self._timeout_duration.total_seconds() - elapsed)

timeout_handler = TimeoutHandler()