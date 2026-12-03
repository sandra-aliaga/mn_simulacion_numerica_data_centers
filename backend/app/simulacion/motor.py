import asyncio
import json
import logging
from pathlib import Path
from threading import BoundedSemaphore

from .conjuntos import obtener_serie, temperatura_inicial
from .modelos import Resultado, Solicitud

OCTAVE = Path(__file__).resolve().parents[2] / "octave"
logger = logging.getLogger(__name__)
turnos = BoundedSemaphore(2)


class MotorNoDisponible(Exception):
    """El proceso de Octave no pudo responder a la solicitud."""


async def ejecutar_octave(datos: dict) -> dict:
    if not turnos.acquire(blocking=False):
        raise MotorNoDisponible("El motor está ocupado. Intente de nuevo en unos segundos.")
    try:
        proceso = await asyncio.create_subprocess_exec(
            "octave-cli",
            "--quiet",
            "--no-history",
            "--path",
            str(OCTAVE),
            str(OCTAVE / "ejecutar.m"),
            stdin=asyncio.subprocess.PIPE,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        entrada = json.dumps(datos, allow_nan=False).encode()
        try:
            salida_bytes, diagnostico = await asyncio.wait_for(
                proceso.communicate(entrada), timeout=30
            )
        except (TimeoutError, asyncio.CancelledError) as fallo:
            if proceso.returncode is None:
                proceso.kill()
            await proceso.wait()
            if isinstance(fallo, asyncio.CancelledError):
                raise
            raise MotorNoDisponible("La simulación excedió el tiempo disponible.") from fallo
    except FileNotFoundError as fallo:
        raise MotorNoDisponible("GNU Octave no está disponible en el servidor.") from fallo
    finally:
        turnos.release()

    if proceso.returncode != 0:
        logger.error(
            "Octave terminó con código %s: %s",
            proceso.returncode,
            diagnostico.decode(errors="replace").strip(),
        )
        raise MotorNoDisponible("Octave no pudo completar la simulación.")
    try:
        salida = json.loads(salida_bytes)
    except json.JSONDecodeError as fallo:
        raise MotorNoDisponible("Octave devolvió una respuesta inválida.") from fallo
    if "entrada_invalida" in salida:
        raise ValueError(salida["entrada_invalida"])
    return salida


async def simular(solicitud: Solicitud) -> Resultado:
    serie, origen, tipo_potencia = obtener_serie(solicitud)
    parametros = solicitud.parametros.model_dump()
    parametros["inicial_c"] = temperatura_inicial(solicitud, serie)
    if parametros["resistencia_kw"] * parametros["capacidad_jk"] <= 0:
        raise ValueError("La constante térmica es demasiado pequeña para la simulación.")
    mediciones = {"tiempo_s": serie.tiempo_medido, "temperatura_c": serie.cpu_c}
    salida = await ejecutar_octave(
        {
            "tiempo_s": serie.tiempo_s,
            "potencia_w": serie.potencia_w,
            "aire_c": serie.aire_c,
            "parametros": parametros,
            "mediciones": mediciones,
            "fin_ajuste_s": 1200 if solicitud.origen == "rise_aire" else 0,
        }
    )
    return Resultado(
        **salida,
        mediciones=mediciones,
        muestras_entrada={
            "tiempo_s": serie.tiempo_s,
            "potencia_w": serie.potencia_w,
            "aire_c": serie.aire_c,
        },
        parametros=parametros,
        origen=origen,
        muestras=len(serie.tiempo_s),
        tipo_potencia=tipo_potencia,
    )
