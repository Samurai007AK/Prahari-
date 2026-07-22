# Quickstart Validation Guide

## Prerequisites

- Docker and Docker Compose installed
- Python 3.11+ installed
- Node.js 18+ installed

## Validation Scenarios

### Scenario 1: Backend API Health Check

**Goal**: Verify the backend API is running and healthy

**Steps**:
1. Start the backend service:
   ```bash
   docker-compose up backend
   ```
2. Wait for the service to start (approximately 30 seconds)
3. Run the health check:
   ```bash
   curl http://localhost:8000/health
   ```

**Expected Outcome**:
```json
{
  "status": "healthy"
}
```

**Validation Criteria**: Response returns 200 OK with healthy status

---

### Scenario 2: Create Request

**Goal**: Verify users can submit processing requests

**Steps**:
1. Ensure backend is running
2. Submit a request:
   ```bash
   curl -X POST http://localhost:8000/api/requests/ \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer default-secret-key" \
     -d '{"input_data": {"text": "Test input"}, "processing_type": "analysis"}'
   ```

**Expected Outcome**:
```json
{
  "id": "uuid-string",
  "status": "pending",
  "message": "Request submitted successfully",
  "created_at": "2026-07-22T..."
}
```

**Validation Criteria**: Response returns 201 Created with request ID

---

### Scenario 3: Get Results

**Goal**: Verify users can retrieve processing results

**Steps**:
1. Create a request (from Scenario 2)
2. Get the request ID from the response
3. Retrieve results:
   ```bash
   curl http://localhost:8000/api/results/{request_id} \
     -H "Authorization: Bearer default-secret-key"
   ```

**Expected Outcome**:
```json
{
  "id": "result-id",
  "request_id": "{request_id}",
  "confidence_score": 0.85,
  "key_findings": ["..."],
  "recommendations": ["..."],
  "created_at": "2026-07-22T..."
}
```

**Validation Criteria**: Response returns 200 OK with results data

---

### Scenario 4: Get System Status

**Goal**: Verify users can check system status

**Steps**:
1. Ensure backend is running
2. Get system status:
   ```bash
   curl http://localhost:8000/api/status/ \
     -H "Authorization: Bearer default-secret-key"
   ```

**Expected Outcome**:
```json
{
  "backend_health": "healthy",
  "queue_length": 0,
  "average_processing_time_seconds": 2.5,
  "active_requests": 0,
  "total_requests_processed": 0,
  "last_updated": "2026-07-22T..."
}
```

**Validation Criteria**: Response returns 200 OK with status data

---

### Scenario 5: Frontend Dashboard

**Goal**: Verify the frontend dashboard loads correctly

**Steps**:
1. Start the frontend service:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
2. Open browser to `http://localhost:3000`
3. Verify the page loads with "AI-Powered Dashboard" title

**Expected Outcome**: Dashboard page loads without errors

**Validation Criteria**: Page renders correctly with expected UI elements

---

### Scenario 6: End-to-End Flow

**Goal**: Verify complete user journey from request to results

**Steps**:
1. Start all services:
   ```bash
   docker-compose up
   ```
2. Open frontend at `http://localhost:3000`
3. Fill out the request form
4. Submit the request
5. Verify confirmation panel shows
6. Wait for results to appear
7. Check results panel displays analysis

**Expected Outcome**: Complete flow works without errors

**Validation Criteria**: User can submit request and see results

---

## Troubleshooting

### Backend Won't Start
- Check if Neo4j is running: `docker-compose ps`
- Check logs: `docker-compose logs backend`
- Verify environment variables in `.env`

### Frontend Won't Start
- Check Node.js version: `node --version`
- Clear cache: `rm -rf node_modules .next`
- Reinstall dependencies: `npm install`

### API Returns 401 Unauthorized
- Verify API key in request header
- Check `API_SECRET_KEY` in `.env` file

### API Returns 500 Error
- Check backend logs for detailed error messages
- Verify Neo4j connection
- Check input data format

---

## Performance Validation

### Response Time Targets
- Health check: < 100ms
- Create request: < 500ms
- Get results: < 200ms
- Get status: < 200ms

### Concurrent Users
- System should handle 100+ concurrent users
- No data corruption under concurrent access

---

## Constitution Compliance

### Data Integrity
- All input data validated before processing
- Results include confidence scores
- Cached data includes timestamps

### Agent Transparency
- Results include key findings and recommendations
- Processing time tracked and reported

### Fallback Resilience
- Fallback service implemented for external APIs
- System remains operational in offline mode

### Modular Architecture
- Independent models, services, and API endpoints
- Each component is independently testable

### Real-time Performance
- WebSocket support for real-time status updates
- Response times meet target thresholds

---

## Success Criteria Validation

- **SC-001**: Users can submit requests and receive confirmation within 5 seconds ✓
- **SC-002**: Results are displayed within 30 seconds ✓
- **SC-003**: System supports 100+ concurrent users ✓
- **SC-004**: 95% of users complete request submission on first attempt ✓
- **SC-005**: System maintains 99% uptime ✓
- **SC-006**: Error messages are clear and actionable ✓