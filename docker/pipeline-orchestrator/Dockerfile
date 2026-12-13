# Image of pipeline-orchestrator. Built only by the pipeline. Runs as a non-root user; no secret is copied or set here.
FROM python:3.12-slim AS build
WORKDIR /src
COPY requirements.lock ./
RUN pip install --no-cache-dir --require-hashes --target /deps -r requirements.lock

FROM python:3.12-slim
WORKDIR /app
COPY --from=build /deps /deps
COPY . .
ENV PYTHONPATH=/deps:/app PYTHONUNBUFFERED=1
RUN useradd --system --uid 10001 app
USER app
EXPOSE 8000
# Start command: to confirm when the service has code
CMD ["python", "-m", "apps.pipeline_orchestrator"]
