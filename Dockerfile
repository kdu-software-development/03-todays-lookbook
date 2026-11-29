FROM node:24-bookworm-slim AS frontend
WORKDIR /build/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
# Frontend imports the public, non-personal product/season catalogues.
COPY backend/app/data/ /build/backend/app/data/
RUN npm run build

FROM python:3.14-slim
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 \
    LOOKBOOK_FRONTEND_DIST=/app/frontend/dist \
    LOOKBOOK_DATA_DIR=/var/data/lookbook \
    PORT=10000
WORKDIR /app
COPY backend/requirements*.txt ./backend/
RUN python -m pip install --no-cache-dir -r backend/requirements-production.txt
COPY backend/ ./backend/
COPY --from=frontend /build/frontend/dist ./frontend/dist/
EXPOSE 10000
CMD ["python", "backend/serve.py"]
