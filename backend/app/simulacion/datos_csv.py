import csv
from dataclasses import dataclass, field
from io import StringIO
from math import isfinite

OBLIGATORIAS = {"tiempo_s", "potencia_w", "aire_c"}
OPCIONALES = {"cpu_c"}
MAX_MUESTRAS = 5000


@dataclass
class Serie:
    tiempo_s: list[float] = field(default_factory=list)
    potencia_w: list[float] = field(default_factory=list)
    aire_c: list[float] = field(default_factory=list)
    tiempo_medido: list[float] = field(default_factory=list)
    cpu_c: list[float] = field(default_factory=list)


def numero(valor: str, columna: str, fila: int, minimo: float, maximo: float) -> float:
    try:
        dato = float(valor.strip())
    except (AttributeError, ValueError) as fallo:
        raise ValueError(f"Fila {fila}: {columna} debe ser un número.") from fallo
    if not isfinite(dato) or not minimo <= dato <= maximo:
        raise ValueError(f"Fila {fila}: {columna} fuera de rango.")
    return dato


def leer_csv(texto: str) -> Serie:
    lector = csv.reader(StringIO(texto.removeprefix("\ufeff"), newline=""), strict=True)
    try:
        encabezado = [campo.strip() for campo in next(lector, [])]
        columnas = set(encabezado)
        if (
            len(encabezado) != len(columnas)
            or not OBLIGATORIAS <= columnas <= OBLIGATORIAS | OPCIONALES
        ):
            raise ValueError("El CSV requiere tiempo_s, potencia_w y aire_c. cpu_c es opcional.")

        serie = Serie()
        for fila in lector:
            if not fila or not any(campo.strip() for campo in fila):
                continue
            if len(fila) != len(encabezado):
                raise ValueError(f"Fila {lector.line_num}: número incorrecto de columnas.")
            if len(serie.tiempo_s) >= MAX_MUESTRAS:
                raise ValueError(f"El CSV admite hasta {MAX_MUESTRAS} muestras.")
            agregar_fila(serie, dict(zip(encabezado, fila, strict=True)), lector.line_num)
    except csv.Error as fallo:
        raise ValueError(f"CSV mal formado en la línea {lector.line_num}.") from fallo

    if len(serie.tiempo_s) < 2:
        raise ValueError("El archivo debe contener al menos dos muestras.")
    origen = serie.tiempo_s[0]
    serie.tiempo_s = [t - origen for t in serie.tiempo_s]
    serie.tiempo_medido = [t - origen for t in serie.tiempo_medido]
    if serie.tiempo_s[-1] > 86400:
        raise ValueError("El archivo debe abarcar como máximo 24 horas.")
    return serie


def agregar_fila(serie: Serie, datos: dict[str, str], fila: int) -> None:
    t = numero(datos["tiempo_s"], "tiempo_s", fila, 0, 10_000_000_000)
    if serie.tiempo_s and t <= serie.tiempo_s[-1]:
        raise ValueError("Los tiempos deben aumentar y no pueden repetirse.")
    serie.tiempo_s.append(t)
    serie.potencia_w.append(numero(datos["potencia_w"], "potencia_w", fila, 0, 1_000_000))
    serie.aire_c.append(numero(datos["aire_c"], "aire_c", fila, -273.15, 2000))
    if datos.get("cpu_c", "").strip():
        serie.tiempo_medido.append(t)
        serie.cpu_c.append(numero(datos["cpu_c"], "cpu_c", fila, -273.15, 2000))
