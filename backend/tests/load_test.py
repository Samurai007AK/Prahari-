import asyncio
import aiohttp
import time
from typing import List, Dict, Any

class LoadTester:
    def __init__(self, base_url: str):
        self.base_url = base_url
        self.results: List[Dict[str, Any]] = []
    
    async def make_request(self, session: aiohttp.ClientSession, request_id: int) -> Dict[str, Any]:
        start_time = time.time()
        try:
            async with session.post(
                f"{self.base_url}/api/requests/",
                json={
                    "input_data": {"text": f"Load test request {request_id}"},
                    "processing_type": "analysis"
                },
                headers={"Authorization": "Bearer test_token"}
            ) as response:
                elapsed = time.time() - start_time
                return {
                    "request_id": request_id,
                    "status": response.status,
                    "elapsed_time": elapsed,
                    "success": response.status == 200
                }
        except Exception as e:
            elapsed = time.time() - start_time
            return {
                "request_id": request_id,
                "status": 0,
                "elapsed_time": elapsed,
                "success": False,
                "error": str(e)
            }
    
    async def run_load_test(self, num_requests: int = 100) -> Dict[str, Any]:
        async with aiohttp.ClientSession() as session:
            tasks = [self.make_request(session, i) for i in range(num_requests)]
            self.results = await asyncio.gather(*tasks)
        
        successful = sum(1 for r in self.results if r["success"])
        failed = num_requests - successful
        avg_time = sum(r["elapsed_time"] for r in self.results) / num_requests
        
        return {
            "total_requests": num_requests,
            "successful": successful,
            "failed": failed,
            "average_response_time": avg_time,
            "requests_per_second": num_requests / max(r["elapsed_time"] for r in self.results)
        }

async def run_load_test():
    tester = LoadTester("http://localhost:8000")
    results = await tester.run_load_test(100)
    print(f"Load Test Results: {results}")
    return results

if __name__ == "__main__":
    asyncio.run(run_load_test())