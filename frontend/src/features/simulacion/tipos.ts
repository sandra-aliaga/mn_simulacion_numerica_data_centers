export type Origen =
  "constante" | "rise_aire" | "bmc_estres" | "sintetico" | "archivo";

export interface Parametros {
  resistencia_kw: number;
  capacidad_jk: number;
  paso_s: number;
  inicial_c: number | null;
  umbral_c: number;
  tolerancia_s: number;
}

export interface Solicitud {
  origen: Origen;
  parametros: Parametros;
  condiciones?: { potencia_w: number; aire_c: number; duracion_s: number };
  contenido_csv?: string;
}

export interface TramoSpline {
  tramo: number;
  t_inicio_s: number;
  t_fin_s: number;
  p_a: number;
  p_b: number;
  p_c: number;
  p_d: number;
  aire_inicio_c: number;
}

export interface PasoRk4 {
  paso: number;
  t_s: number;
  h_s: number;
  temp_c: number;
  potencia_w: number;
  aire_c: number;
  k1: number;
  k2: number;
  k3: number;
  k4: number;
  siguiente_c: number;
}

export interface IteracionBiseccion {
  iteracion: number;
  a_s: number;
  b_s: number;
  medio_s: number;
  g_medio_c: number;
  ancho_s: number;
}

export interface DetalleCalculo {
  spline: {
    nodos_entrada: number;
    tramos_totales: number;
    puntos_malla: number;
    potencia_min_w: number;
    potencia_max_w: number;
    tramos: TramoSpline[];
  };
  rk4: {
    pasos_totales: number;
    h_min_s: number;
    h_max_s: number;
    muestras: PasoRk4[];
  };
  biseccion: {
    inicio_s: number | null;
    fin_s: number | null;
    iteraciones: IteracionBiseccion[];
  };
  consola: string[];
}

export interface Resultado {
  tiempo_s: number[];
  temperatura_c: number[];
  potencia_w: number[];
  aire_c: number[];
  cruce: {
    estado: "detectado" | "sin_cruce";
    tiempo_s: number | null;
    ancho_s: number | null;
    iteraciones: number;
  };
  cruce_medido: { desde_s: number | null; hasta_s: number | null };
  maxima_c: number;
  constante_tiempo_s: number;
  error: {
    rmse_c: number | null;
    maximo_analitico_c: number | null;
    cruce_analitico_s: number | null;
  };
  mediciones: { tiempo_s: number[]; temperatura_c: number[] };
  muestras_entrada: {
    tiempo_s: number[];
    potencia_w: number[];
    aire_c: number[];
  };
  detalle: DetalleCalculo;
  parametros: Parametros;
  origen: string;
  muestras: number;
  tipo_potencia: string;
}

export type Etapa = 1 | 2 | 3;

export interface EstadoVisual {
  etapa: Etapa;
  progreso: number;
}
