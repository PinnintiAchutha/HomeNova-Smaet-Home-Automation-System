.PHONY: help install build start run dev test clean docker-build docker-run

help:
	@echo "HomeNova Smart Home Automation System"
	@echo "  make install      - Install backend and frontend dependencies"
	@echo "  make build        - Build frontend assets"
	@echo "  make start        - Start application server (python main.py)"
	@echo "  make dev          - Run in development mode"
	@echo "  make test         - Run test suite"
	@echo "  make clean        - Clean cache directories"

install:
	pip install -r backend/requirements.txt
	cd frontend && npm install

build:
	cd frontend && npm run build

start:
	python main.py

run: start

dev: start

test:
	pytest backend/tests

clean:
	rm -rf frontend/dist backend/__pycache__ .pytest_cache

docker-build:
	docker build -t homenova:latest .

docker-run:
	docker run -p 8000:8000 homenova:latest
