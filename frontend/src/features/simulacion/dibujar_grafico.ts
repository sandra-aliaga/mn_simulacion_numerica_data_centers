import type { Resultado } from "./tipos";

export const numero = new Intl.NumberFormat("es-PE", {
  maximumFractionDigits: 2,
});
const tema = getComputedStyle(document.documentElement);
export const color = (token: string) =>
  tema.getPropertyValue("--color-" + token).trim();

interface Escala {
  izquierda: number;
  derecha: number;
  arriba: number;
  abajo: number;
  minima: number;
  maxima: number;
  final: number;
}

export function escalas(o: Resultado, ancho: number, alto: number): Escala {
  const valores = [...o.temperatura_c, ...o.mediciones.temperatura_c];
  const min = Math.min(...valores);
  const max = Math.max(...valores);
  const margen = Math.max((max - min) * 0.12, 0.6);
  return {
    izquierda: 54,
    derecha: ancho - 23,
    arriba: 23,
    abajo: alto - 43,
    minima: min - margen,
    maxima: max + margen,
    final: o.tiempo_s.at(-1)!,
  };
}

export function ejeX(e: Escala, t: number): number {
  return e.izquierda + (t / e.final) * (e.derecha - e.izquierda);
}

export function ejeY(e: Escala, y: number): number {
  return (
    e.abajo - ((y - e.minima) / (e.maxima - e.minima)) * (e.abajo - e.arriba)
  );
}

export function linea(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  xf: number,
  yf: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(xf, yf);
  ctx.stroke();
}

export function punto(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radio: number,
): void {
  ctx.beginPath();
  ctx.arc(x, y, radio, 0, 2 * Math.PI);
  ctx.fill();
}

export function ejes(
  ctx: CanvasRenderingContext2D,
  e: Escala,
  ancho: number,
  alto: number,
): void {
  ctx.strokeStyle = color("linea");
  ctx.fillStyle = color("secundario");
  ctx.font = "12px system-ui, sans-serif";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 5; i += 1) {
    const t = (e.final * i) / 5;
    const x = ejeX(e, t);
    const y = e.arriba + ((e.abajo - e.arriba) * i) / 5;
    linea(ctx, e.izquierda, y, e.derecha, y);
    linea(ctx, x, e.arriba, x, e.abajo);
    ctx.textAlign = "right";
    ctx.fillText(
      numero.format(e.maxima - ((e.maxima - e.minima) * i) / 5),
      e.izquierda - 7,
      y + 4,
    );
    if (ancho > 410 || i % 2 === 0 || i === 5) {
      ctx.textAlign = "center";
      ctx.fillText(numero.format(t), x, e.abajo + 17);
    }
  }
  ctx.textAlign = "left";
  ctx.fillText("°C", e.izquierda, 13);
  ctx.textAlign = "center";
  ctx.fillText("Tiempo (s)", (e.izquierda + e.derecha) / 2, alto - 7);
}

export function series(
  ctx: CanvasRenderingContext2D,
  e: Escala,
  r: Resultado,
): void {
  const umbral = r.parametros.umbral_c;
  if (umbral >= e.minima && umbral <= e.maxima) {
    ctx.strokeStyle = color("umbral");
    ctx.setLineDash([6, 5]);
    linea(ctx, e.izquierda, ejeY(e, umbral), e.derecha, ejeY(e, umbral));
    ctx.setLineDash([]);
  }
  ctx.strokeStyle = color("acento");
  ctx.lineWidth = 2.6;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(ejeX(e, r.tiempo_s[0]), ejeY(e, r.temperatura_c[0]));
  for (let i = 1; i < r.tiempo_s.length; i += 1) {
    ctx.lineTo(ejeX(e, r.tiempo_s[i]), ejeY(e, r.temperatura_c[i]));
  }
  ctx.stroke();

  ctx.fillStyle = color("medida");
  r.mediciones.tiempo_s.forEach((t, i) => {
    punto(ctx, ejeX(e, t), ejeY(e, r.mediciones.temperatura_c[i]), 3);
  });
  if (r.cruce.tiempo_s !== null && umbral >= e.minima && umbral <= e.maxima) {
    ctx.fillStyle = color("umbral");
    punto(ctx, ejeX(e, r.cruce.tiempo_s), ejeY(e, umbral), 4.6);
  }
}
