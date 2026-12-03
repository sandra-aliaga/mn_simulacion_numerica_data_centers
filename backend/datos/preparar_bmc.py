"""Normaliza el tramo inicial del ensayo BMC 202307311829."""

import csv
import math
import sys
from datetime import datetime
from itertools import pairwise
from pathlib import Path

COLUMNAS = {"_time", "device_id", "Inlet_Temp", "Cpu1_Temp", "PSU1_Total_Power", "PSU2_Total_Power"}
origen, destino = map(Path, sys.argv[1:])
registros = []
campos = None
with origen.open(encoding="utf-8", newline="") as archivo:
    for fila in csv.reader(archivo):
        if not fila:
            continue
        if fila[:3] == ["", "result", "table"]:
            campos = fila if COLUMNAS.issubset(fila) else None
            continue
        if campos is None or fila[0].startswith("#"):
            continue
        datos = dict(zip(campos, fila))
        if datos.get("device_id") != "bmc":
            continue
        momento = datetime.fromisoformat(datos["_time"])
        potencia = float(datos["PSU1_Total_Power"]) + float(datos["PSU2_Total_Power"])
        entrada = float(datos["Inlet_Temp"])
        cpu = float(datos["Cpu1_Temp"])
        if not all(math.isfinite(valor) for valor in (potencia, entrada, cpu)):
            raise ValueError("Lectura no finita")
        registros.append((momento, potencia, entrada, cpu))

registros.sort()
if any(anterior[0] == siguiente[0] for anterior, siguiente in pairwise(registros)):
    raise ValueError("Hay tiempos BMC duplicados")

inicio = registros[0][0]
filas = [
    (int((momento - inicio).total_seconds()), potencia, entrada, cpu)
    for momento, potencia, entrada, cpu in registros
    if (momento - inicio).total_seconds() < 600
]
with destino.open("w", encoding="utf-8", newline="") as archivo:
    salida = csv.writer(archivo, lineterminator="\n")
    salida.writerow(("tiempo_s", "potencia_w", "aire_c", "cpu_c"))
    salida.writerows(filas)
print(f"{len(filas)} lecturas de {registros[0][0]} a {registros[len(filas) - 1][0]}")
