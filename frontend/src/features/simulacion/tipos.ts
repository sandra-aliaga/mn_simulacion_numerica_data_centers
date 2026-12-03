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
  parametros: Parametros;
  origen: string;
  muestras: number;
  tipo_potencia: string;
}
