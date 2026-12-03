import type { EstadoVisual, Resultado } from "./tipos";
import {
  color,
  ejeX,
  ejeY,
  ejes,
  escalas,
  linea,
  numero,
  punto,
  series,
} from "./dibujar_grafico";

export function crearGrafico(canvas: HTMLCanvasElement, lectura: HTMLElement) {
  const ctx = canvas.getContext("2d")!;
  let resultado: Resultado | null = null;
  let visual: EstadoVisual = { etapa: 3, progreso: 1 };
  let cursor: number | null = null;

  function dibujar(): void {
    const ancho = canvas.clientWidth;
    const alto = canvas.clientHeight;
    if (ancho === 0 || alto === 0) return;
    const escala = window.devicePixelRatio || 1;
    canvas.width = Math.round(ancho * escala);
    canvas.height = Math.round(alto * escala);
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    ctx.fillStyle = color("superficie");
    ctx.fillRect(0, 0, ancho, alto);
    lectura.hidden = true;
    if (!resultado) return;

    const esPotencia = visual.etapa === 1;
    const unidad = esPotencia ? "W" : "°C";
    const e = escalas(resultado, ancho, alto, esPotencia);
    ejes(ctx, e, ancho, alto, unidad);
    series(ctx, e, resultado, visual);
    if (cursor === null || cursor < e.izquierda || cursor > e.derecha) return;

    const t = ((cursor - e.izquierda) / (e.derecha - e.izquierda)) * e.final;
    const i = buscarInstante(resultado.tiempo_s, t);
    const x = ejeX(e, resultado.tiempo_s[i]);
    const valor = esPotencia
      ? resultado.potencia_w[i]
      : resultado.temperatura_c[i];
    ctx.strokeStyle = color("secundario");
    ctx.lineWidth = 0.8;
    linea(ctx, x, e.arriba, x, e.abajo);
    ctx.fillStyle = color("acento");
    punto(ctx, x, ejeY(e, valor), 4.5);
    lectura.textContent =
      numero.format(resultado.tiempo_s[i]) +
      " s · " +
      numero.format(valor) +
      " " +
      unidad;
    lectura.hidden = false;
  }

  new ResizeObserver(dibujar).observe(canvas);
  canvas.addEventListener("pointermove", (evento) => {
    cursor = evento.clientX - canvas.getBoundingClientRect().left;
    dibujar();
  });
  canvas.addEventListener("pointerleave", () => {
    cursor = null;
    dibujar();
  });
  return (
    datos: Resultado | null,
    estadoVisual: EstadoVisual = { etapa: 3, progreso: 1 },
  ) => {
    resultado = datos;
    visual = estadoVisual;
    if (datos === null) cursor = null;
    dibujar();
  };
}

function buscarInstante(tiempos: number[], objetivo: number): number {
  let i = 0;
  let j = tiempos.length - 1;
  while (j - i > 1) {
    const medio = Math.floor((i + j) / 2);
    if (tiempos[medio] < objetivo) i = medio;
    else j = medio;
  }
  return Math.abs(tiempos[i] - objetivo) <= Math.abs(tiempos[j] - objetivo)
    ? i
    : j;
}
