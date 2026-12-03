import type { Resultado } from "./tipos";

function descargar(blob: Blob, nombre: string): void {
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportarCsv(r: Resultado): void {
  const encabezado =
    "tiempo_s,temperatura_simulada_c,cpu_c,potencia_w,aire_c,umbral_c,resistencia_kw,capacidad_jk,paso_s";
  const medidas = new Map(
    r.mediciones.tiempo_s.map((t, i) => [t, r.mediciones.temperatura_c[i]]),
  );
  const lineas = r.tiempo_s.map((t, i) =>
    [
      t,
      r.temperatura_c[i],
      medidas.get(t) ?? "",
      r.potencia_w[i],
      r.aire_c[i],
      r.parametros.umbral_c,
      r.parametros.resistencia_kw,
      r.parametros.capacidad_jk,
      r.parametros.paso_s,
    ].join(","),
  );
  descargar(
    new Blob([[encabezado, ...lineas].join("\n") + "\n"], {
      type: "text/csv;charset=utf-8",
    }),
    "simulacion_termica.csv",
  );
}

export function exportarPng(canvas: HTMLCanvasElement): void {
  canvas.toBlob((blob) => {
    if (blob) descargar(blob, "temperatura_cpu.png");
  }, "image/png");
}

const plantillaCsv = [
  "tiempo_s,potencia_w,aire_c,cpu_c",
  "0,75,24.5,48.0",
  "60,110,24.8,52.4",
  "120,130,25.0,57.1",
  "180,130,25.1,60.3",
  "240,95,25.0,58.2",
  "300,80,24.9,55.0",
].join("\n");

export function descargarPlantillaCsv(): void {
  descargar(
    new Blob([plantillaCsv + "\n"], { type: "text/csv;charset=utf-8" }),
    "plantilla_termica.csv",
  );
}
