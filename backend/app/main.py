from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from .simulacion.rutas import rutas

app = FastAPI(title="Simulador térmico", version="0.9.0-beta")
app.include_router(rutas)

frontend = Path(__file__).resolve().parents[2] / "frontend" / "dist"
if frontend.is_dir():
    app.mount("/", StaticFiles(directory=frontend, html=True), name="interfaz")
