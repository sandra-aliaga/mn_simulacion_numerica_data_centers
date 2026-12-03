FROM node:24-bookworm-slim AS interfaz
WORKDIR /construccion
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ .
RUN npm run build

FROM python:3.13-slim-trixie
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app/backend
RUN apt-get update && apt-get install -y --no-install-recommends octave \
    && rm -rf /var/lib/apt/lists/*
COPY backend/requirements.lock .
RUN pip install --no-cache-dir -r requirements.lock
COPY backend/app/ app/
COPY backend/octave/ octave/
COPY backend/datos/ejemplos/ datos/ejemplos/
COPY --from=interfaz /construccion/dist/ /app/frontend/dist/
RUN adduser --disabled-password --gecos "" termico
USER termico
EXPOSE 8000
CMD ["python", "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
