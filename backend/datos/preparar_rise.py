"""Extrae una serie de CPU del caso 1, refrigeración por aire, de RISE."""

import argparse
import csv
import hashlib
import io
import math
from datetime import datetime
from pathlib import Path
from zipfile import ZipFile

MD5_RISE = "a4f36e66f19244f00a449428104c8e97"
ARCHIVO_AIRE = "zenodo_package/data/ocp_air_cooling_5min.csv"
COLUMNAS = (
    "cpu_power_W__srv1_cpu1",
    "server_inlet_temp_C__srv1",
    "cpu_temp_C__srv1_cpu1",
)
INICIO_DEMO = datetime(2024, 10, 31, 19, 30)
FIN_DEMO = datetime(2024, 10, 31, 21)


def preparar(origen: Path, destino: Path, demo: bool) -> None:
    """Normaliza unidades y tiempos sin interpolar las mediciones originales."""
    with origen.open("rb") as archivo:
        if hashlib.file_digest(archivo, "md5").hexdigest() != MD5_RISE:
            raise ValueError("La suma MD5 no coincide con el archivo publicado en Zenodo")

    with (
        ZipFile(origen) as paquete,
        io.TextIOWrapper(paquete.open(ARCHIVO_AIRE), encoding="utf-8", newline="") as archivo,
    ):
        registros = tomar_registros(csv.DictReader(archivo), demo)

    if len(registros) != (19 if demo else 249):
        raise ValueError("La cantidad de observaciones no coincide con el tramo documentado")

    inicio = registros[0][0]
    with destino.open("w", encoding="utf-8", newline="") as archivo:
        salida = csv.writer(archivo, lineterminator="\n")
        salida.writerow(("tiempo_s", "potencia_w", "aire_c", "cpu_c"))
        for paso, (fecha, *valores) in enumerate(registros):
            segundos = int((fecha - inicio).total_seconds())
            if segundos != paso * 300:
                raise ValueError("El tramo contiene tiempos desordenados o faltantes")
            salida.writerow((segundos, *(f"{valor:g}" for valor in valores)))


def tomar_registros(lector: csv.DictReader, demo: bool) -> list[tuple]:
    """Selecciona las fechas del caso 1 o la ventana breve de demostración."""
    registros = []
    for fila in lector:
        if fila["case_id"] != "1":
            continue
        fecha = datetime.fromisoformat(fila["time_local"])
        if demo and not INICIO_DEMO <= fecha <= FIN_DEMO:
            continue
        valores = tuple(float(fila[columna]) for columna in COLUMNAS)
        if not all(math.isfinite(valor) for valor in valores):
            raise ValueError(f"Hay una lectura no finita en {fecha}")
        registros.append((fecha, *valores))
    return registros


if __name__ == "__main__":
    argumentos = argparse.ArgumentParser(description=__doc__)
    argumentos.add_argument("zip", type=Path)
    argumentos.add_argument("csv", type=Path)
    argumentos.add_argument("--demo", action="store_true", help="Exporta el tramo de 90 minutos")
    opciones = argumentos.parse_args()
    preparar(opciones.zip, opciones.csv, opciones.demo)
