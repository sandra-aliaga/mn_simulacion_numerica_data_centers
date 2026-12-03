from dataclasses import dataclass
from pathlib import Path

from .datos_csv import Serie, leer_csv
from .modelos import Solicitud

DATOS = Path(__file__).resolve().parents[2] / "datos" / "ejemplos"


@dataclass(frozen=True)
class Conjunto:
    archivo: str
    nombre: str
    tipo_potencia: str


CONJUNTOS = {
    "rise_aire": Conjunto("rise_demo.csv", "RISE · CPU1 refrigerada por aire", "CPU1 medida"),
    "bmc_estres": Conjunto("bmc_estres.csv", "Ensayo BMCData", "Servidor completo (aproximación)"),
    "sintetico": Conjunto("sintetico.csv", "Cambios de carga sintéticos", "CPU sintética"),
}


def obtener_serie(solicitud: Solicitud) -> tuple[Serie, str, str]:
    if solicitud.origen == "constante":
        c = solicitud.condiciones
        return (
            Serie([0, c.duracion_s], [c.potencia_w] * 2, [c.aire_c] * 2),
            "Entradas constantes",
            "CPU (entrada configurada)",
        )
    if solicitud.origen == "archivo":
        if not solicitud.contenido_csv or not solicitud.contenido_csv.strip():
            raise ValueError("Seleccione un CSV con datos antes de simular.")
        return leer_csv(solicitud.contenido_csv), "Archivo CSV", "potencia_w del archivo"

    conjunto = CONJUNTOS[solicitud.origen]
    serie = leer_csv((DATOS / conjunto.archivo).read_text(encoding="utf-8"))
    return serie, conjunto.nombre, conjunto.tipo_potencia


def temperatura_inicial(solicitud: Solicitud, serie: Serie) -> float:
    if solicitud.parametros.inicial_c is not None:
        return solicitud.parametros.inicial_c
    if serie.tiempo_medido and serie.tiempo_medido[0] == 0:
        return serie.cpu_c[0]
    if solicitud.origen == "constante":
        return 42
    raise ValueError("Indique la temperatura inicial si no hay una medición de CPU en t = 0.")
