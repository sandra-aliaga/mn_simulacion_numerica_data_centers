from fastapi import APIRouter, HTTPException

from .modelos import Resultado, Solicitud
from .motor import MotorNoDisponible, simular

rutas = APIRouter(prefix="/api")


@rutas.post("/simular", response_model=Resultado)
async def crear_simulacion(solicitud: Solicitud) -> Resultado:
    try:
        return await simular(solicitud)
    except ValueError as fallo:
        raise HTTPException(422, str(fallo)) from fallo
    except MotorNoDisponible as fallo:
        raise HTTPException(503, str(fallo)) from fallo
