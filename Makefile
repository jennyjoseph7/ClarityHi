.PHONY: help setup dev-up dev-down backend-shell frontend-shell migrate test logs

help:
	@echo "Available commands:"
	@echo "  make setup         - Copy .env.example to .env"
	@echo "  make dev-up        - Start development environment"
	@echo "  make dev-down      - Stop development environment"
	@echo "  make backend-shell - Open shell in backend container"
	@echo "  make frontend-shell- Open shell in frontend container"
	@echo "  make migrate       - Run database migrations"
	@echo "  make test          - Run backend tests"
	@echo "  make logs          - View container logs"

setup:
	cp .env.example .env
	@echo "Created .env file. Please update with your settings."

dev-up:
	docker-compose up -d
	@echo "Services starting..."
	@echo "Backend: http://localhost:8000"
	@echo "Frontend: http://localhost:5173"
	@echo "API Docs: http://localhost:8000/docs"

dev-down:
	docker-compose down

backend-shell:
	docker-compose exec backend bash

frontend-shell:
	docker-compose exec frontend sh

migrate:
	docker-compose exec backend alembic upgrade head

test:
	docker-compose exec backend pytest -v

logs:
	docker-compose logs -f

logs-backend:
	docker-compose logs -f backend

logs-frontend:
	docker-compose logs -f frontend
