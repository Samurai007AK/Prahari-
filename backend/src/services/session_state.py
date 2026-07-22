from typing import Dict, Any, Optional, List
from datetime import datetime, timedelta
import threading
from ..utils.logger import logger

class SessionState:
    def __init__(self):
        self._sessions: Dict[str, Dict[str, Any]] = {}
        self._active_requests: Dict[str, List[str]] = {}
        self._lock = threading.RLock()
        self._session_timeout = timedelta(minutes=30)
    
    def create_session(self, user_id: str) -> str:
        import uuid
        session_id = str(uuid.uuid4())
        with self._lock:
            self._sessions[session_id] = {
                "user_id": user_id,
                "created_at": datetime.utcnow(),
                "last_activity": datetime.utcnow(),
                "status": "active"
            }
            self._active_requests[session_id] = []
            logger.info(f"Session created: {session_id}", extra={
                "user_id": user_id
            })
            return session_id
    
    def get_session(self, session_id: str) -> Optional[Dict[str, Any]]:
        with self._lock:
            session = self._sessions.get(session_id)
            if session and self._is_session_valid(session):
                session["last_activity"] = datetime.utcnow()
                return session
            return None
    
    def _is_session_valid(self, session: Dict[str, Any]) -> bool:
        last_activity = session.get("last_activity", datetime.utcnow())
        return datetime.utcnow() - last_activity < self._session_timeout
    
    def add_active_request(self, session_id: str, request_id: str):
        with self._lock:
            if session_id in self._active_requests:
                self._active_requests[session_id].append(request_id)
                logger.info(f"Active request added: {request_id}", extra={
                    "session_id": session_id
                })
    
    def remove_active_request(self, session_id: str, request_id: str):
        with self._lock:
            if session_id in self._active_requests:
                if request_id in self._active_requests[session_id]:
                    self._active_requests[session_id].remove(request_id)
                    logger.info(f"Active request removed: {request_id}", extra={
                        "session_id": session_id
                    })
    
    def get_active_requests(self, session_id: str) -> List[str]:
        with self._lock:
            return self._active_requests.get(session_id, [])
    
    def get_user_sessions(self, user_id: str) -> List[Dict[str, Any]]:
        with self._lock:
            return [
                {
                    "session_id": sid,
                    **session
                }
                for sid, session in self._sessions.items()
                if session.get("user_id") == user_id and self._is_session_valid(session)
            ]
    
    def cleanup_expired_sessions(self):
        with self._lock:
            expired_sessions = [
                sid for sid, session in self._sessions.items()
                if not self._is_session_valid(session)
            ]
            for session_id in expired_sessions:
                del self._sessions[session_id]
                if session_id in self._active_requests:
                    del self._active_requests[session_id]
            if expired_sessions:
                logger.info(f"Cleaned up {len(expired_sessions)} expired sessions")
    
    def get_system_stats(self) -> Dict[str, Any]:
        with self._lock:
            return {
                "total_sessions": len(self._sessions),
                "active_sessions": sum(
                    1 for s in self._sessions.values()
                    if self._is_session_valid(s)
                ),
                "total_active_requests": sum(
                    len(requests) for requests in self._active_requests.values()
                )
            }

session_state = SessionState()