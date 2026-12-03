from typing import Literal

from pydantic import BaseModel, Field, FiniteFloat


class Parametros(BaseModel):
    resistencia_kw: FiniteFloat = Field(0.34, gt=0, le=100)
    capacidad_jk: FiniteFloat = Field(340, gt=0, le=10_000_000)
    paso_s: FiniteFloat = Field(20, gt=0)
    inicial_c: FiniteFloat | None = Field(None, ge=-273.15, le=2000)
    umbral_c: FiniteFloat = Field(51, ge=-273.15, le=2000)
    tolerancia_s: FiniteFloat = Field(0.1, ge=0.000001, le=1)


class Condiciones(BaseModel):
    potencia_w: FiniteFloat = Field(100, ge=0, le=1_000_000)
    aire_c: FiniteFloat = Field(25, ge=-273.15, le=2000)
    duracion_s: FiniteFloat = Field(600, gt=0, le=86400)


class Solicitud(BaseModel):
    origen: Literal["constante", "rise_aire", "bmc_estres", "sintetico", "archivo"] = "constante"
    parametros: Parametros = Field(default_factory=Parametros)
    condiciones: Condiciones = Field(default_factory=Condiciones)
    contenido_csv: str | None = Field(None, max_length=200_000)


class Mediciones(BaseModel):
    tiempo_s: list[float]
    temperatura_c: list[float]


class MuestrasEntrada(BaseModel):
    tiempo_s: list[float]
    potencia_w: list[float]
    aire_c: list[float]


class TramoSpline(BaseModel):
    tramo: int
    t_inicio_s: float
    t_fin_s: float
    p_a: float
    p_b: float
    p_c: float
    p_d: float
    aire_inicio_c: float


class DetalleSpline(BaseModel):
    nodos_entrada: int
    tramos_totales: int
    puntos_malla: int
    potencia_min_w: float
    potencia_max_w: float
    tramos: list[TramoSpline]


class PasoRk4(BaseModel):
    paso: int
    t_s: float
    h_s: float
    temp_c: float
    potencia_w: float
    aire_c: float
    k1: float
    k2: float
    k3: float
    k4: float
    siguiente_c: float


class DetalleRk4(BaseModel):
    pasos_totales: int
    h_min_s: float
    h_max_s: float
    muestras: list[PasoRk4]


class IteracionBiseccion(BaseModel):
    iteracion: int
    a_s: float
    b_s: float
    medio_s: float
    g_medio_c: float
    ancho_s: float


class DetalleBiseccion(BaseModel):
    inicio_s: float | None
    fin_s: float | None
    iteraciones: list[IteracionBiseccion]


class DetalleCalculo(BaseModel):
    spline: DetalleSpline
    rk4: DetalleRk4
    biseccion: DetalleBiseccion
    consola: list[str]


class Cruce(BaseModel):
    estado: Literal["detectado", "sin_cruce"]
    tiempo_s: float | None
    ancho_s: float | None
    iteraciones: int


class CruceMedido(BaseModel):
    desde_s: float | None
    hasta_s: float | None


class Metricas(BaseModel):
    rmse_c: float | None
    maximo_analitico_c: float | None
    cruce_analitico_s: float | None


class Resultado(BaseModel):
    tiempo_s: list[float]
    temperatura_c: list[float]
    potencia_w: list[float]
    aire_c: list[float]
    cruce: Cruce
    cruce_medido: CruceMedido
    maxima_c: float
    constante_tiempo_s: float
    error: Metricas
    mediciones: Mediciones
    muestras_entrada: MuestrasEntrada
    detalle: DetalleCalculo
    parametros: Parametros
    origen: str
    muestras: int
    tipo_potencia: str
