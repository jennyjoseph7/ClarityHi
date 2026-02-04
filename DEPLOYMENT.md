# Deployment Guide

## Local Development Setup

### Prerequisites
- Docker and Docker Compose
- Node.js 18+ (for local development)
- Python 3.11+ (for local development)

### Quick Start
1. Clone the repository
2. Copy `.env.example` to `.env` and customize settings
3. Run the application:
   ```bash
   make setup      # Copies .env.example to .env
   make dev-up     # Starts all services
   ```

### Available Commands
- `make setup` - Copy .env.example to .env
- `make dev-up` - Start development environment
- `make dev-down` - Stop development environment
- `make backend-shell` - Open shell in backend container
- `make frontend-shell` - Open shell in frontend container
- `make migrate` - Run database migrations
- `make test` - Run backend tests
- `make logs` - View all container logs
- `make logs-backend` - View backend logs
- `make logs-frontend` - View frontend logs

## Production Deployment

### Environment Configuration
Update the `.env` file with production settings:
- Set strong passwords for PostgreSQL
- Configure production secret keys
- Set proper CORS origins
- Configure Redis for production

### Docker Compose Override (Production)
Create a `docker-compose.prod.yml` file with production configurations:

```yaml
version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://clarity_user:PRODUCTION_PASSWORD@postgres:5432/clarity_hi
      - REDIS_URL=redis://redis:6379/0
      - SECRET_KEY=PRODUCTION_SECRET_KEY
      - ENVIRONMENT=production
    depends_on:
      - postgres
      - redis
    restart: unless-stopped

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.prod
    ports:
      - "80:80"
    environment:
      - VITE_API_URL=/api
    restart: unless-stopped

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_USER=clarity_user
      - POSTGRES_PASSWORD=PRODUCTION_PASSWORD
      - POSTGRES_DB=clarity_hi
    volumes:
      - postgres_data_prod:/var/lib/postgresql/data
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data_prod:/data
    restart: unless-stopped

volumes:
  postgres_data_prod:
  redis_data_prod:
```

### Production Frontend Dockerfile
Create `frontend/Dockerfile.prod`:

```dockerfile
FROM node:20-alpine AS build

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Deployment Steps
1. Build and push Docker images to registry
2. Deploy to your infrastructure (cloud provider, Kubernetes, etc.)
3. Run database migrations
4. Monitor logs and health checks

### Health Checks
The application provides health checks at:
- `/health` - Basic health check
- `/docs` - API documentation

### Scaling Recommendations
- Scale backend services based on API load
- Use Redis cluster for high availability
- Use PostgreSQL replication for database scaling
- CDN for static assets serving