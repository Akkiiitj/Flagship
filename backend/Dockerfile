# Stage 1: Install dependencies
FROM python:3.10-slim AS builder

WORKDIR /install

COPY requirements-runtime.txt .

RUN pip install --no-cache-dir \
    --prefix=/install/dependencies \
    -r requirements-runtime.txt


# Stage 2: Runtime
FROM python:3.10-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app \
    OTEL_SERVICE_NAME=opd-backend

WORKDIR /app

# Copy installed dependencies
COPY --from=builder /install/dependencies /usr/local

RUN opentelemetry-bootstrap -a install

# Create non-root user
RUN groupadd --system appgroup && \
    useradd --system --gid appgroup appuser && \
    chown -R appuser:appgroup /app

# Copy application files
COPY --chown=appuser:appgroup app/ ./app/
COPY --chown=appuser:appgroup alembic/ ./alembic/
COPY --chown=appuser:appgroup alembic.ini .

USER appuser

EXPOSE 8000

CMD ["sh", "-c", "alembic upgrade head && exec opentelemetry-instrument uvicorn app.main:app --host 0.0.0.0 --port 8000"]