# Multi-stage Dockerfile for HomeNova Smart Home Automation System
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci || npm install
COPY frontend/ ./
RUN npm run build

FROM python:3.12-slim AS runner
WORKDIR /app

ENV PYTHONUNBUFFERED=1 \
    PORT=8000 \
    HOST=0.0.0.0

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install python dependencies
COPY backend/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend application, scripts, and built frontend
COPY backend/ /app/backend/
COPY scripts/ /app/scripts/
COPY --from=frontend-builder /app/frontend/dist /app/frontend/dist
COPY main.py app.py ./

EXPOSE 8000

CMD ["python", "main.py"]
