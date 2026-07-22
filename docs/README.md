# AI-Powered Dashboard Application

## Overview

This is an AI-powered dashboard application with a backend API service for processing requests and a frontend dashboard for user interaction.

## Architecture

### Backend (Python FastAPI)
- **API Endpoints**: `/api/requests/`, `/api/results/`, `/api/status/`
- **Models**: Request, Result, User, SystemStatus
- **Services**: Request validation, Fallback mechanisms
- **Database**: Neo4j for knowledge graph storage

### Frontend (Next.js 14)
- **Components**: RequestForm, ResultsPanel, StatusDashboard, HistorySection, ConfirmationPanel
- **Services**: API integration, Results service
- **Styling**: Tailwind CSS

## Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+
- Docker and Docker Compose

### Installation

1. Clone the repository
2. Copy `.env.example` to `.env` and configure environment variables
3. Run `docker-compose up` to start all services

### Development

#### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn src.main:app --reload
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

## API Documentation

### Requests
- `POST /api/requests/` - Create a new request
- `GET /api/requests/{request_id}` - Get request details

### Results
- `GET /api/results/{request_id}` - Get results for a request

### Status
- `GET /api/status/` - Get system status
- `WS /api/status/ws` - WebSocket for real-time status updates

## Testing

### Backend Tests
```bash
cd backend
pytest
```

### Frontend Tests
```bash
cd frontend
npm test
```

## Deployment

### Docker Deployment
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| NEO4J_URI | Neo4j connection URI | bolt://localhost:7687 |
| NEO4J_USER | Neo4j username | neo4j |
| NEO4J_PASSWORD | Neo4j password | prahari_password |
| API_SECRET_KEY | API authentication key | default-secret-key |
| DEMO_MODE | Enable demo mode | true |
| CACHE_ENABLED | Enable caching | true |

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.