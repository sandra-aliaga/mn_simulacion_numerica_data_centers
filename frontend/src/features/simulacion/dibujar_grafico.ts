import type { EstadoVisual, Resultado } from "./tipos";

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

export function escalas(
  o: Resultado,
  ancho: number,
  alto: number,
  esPotencia = false,
): Escala {
  const valores = esPotencia
    ? [...o.potencia_w, ...o.muestras_entrada.potencia_w]
    : [...o.temperatura_c, ...o.mediciones.temperatura_c];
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
  unidad: string,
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
  ctx.fillText(unidad, e.izquierda, 13);
  ctx.textAlign = "center";
  ctx.fillText("Tiempo (s)", (e.izquierda + e.derecha) / 2, alto - 7);
}

export function series(
  ctx: CanvasRenderingContext2D,
  e: Escala,
  r: Resultado,
  visual: EstadoVisual = { etapa: 3, progreso: 1 },
): void {
  const { etapa, progreso } = visual;
  const p = Math.min(1, Math.max(0, progreso));

  if (etapa === 1) {
    const ultimo = Math.max(1, Math.floor((r.tiempo_s.length - 1) * p));
    ctx.strokeStyle = color("acento");
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(ejeX(e, r.tiempo_s[0]), ejeY(e, r.potencia_w[0]));
    for (let i = 1; i <= ultimo; i += 1) {
      ctx.lineTo(ejeX(e, r.tiempo_s[i]), ejeY(e, r.potencia_w[i]));
    }
    ctx.stroke();
    ctx.fillStyle = color("medida");
    const entradas = r.muestras_entrada;
    entradas.tiempo_s.forEach((t, i) => {
      if (t <= r.tiempo_s[ultimo])
        punto(ctx, ejeX(e, t), ejeY(e, entradas.potencia_w[i]), 3.4);
    });
    return;
  }

  // Etapa 3: umbral y banda de bisección estrechándose
  const umbral = r.parametros.umbral_c;
  const umbralVisible = umbral >= e.minima && umbral <= e.maxima;
  if (etapa === 3 && umbralVisible) {
    const xFinUmbral =
      e.izquierda + (e.derecha - e.izquierda) * Math.min(1, p * 2.2);
    ctx.strokeStyle = color("umbral");
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 5]);
    linea(ctx, e.izquierda, ejeY(e, umbral), xFinUmbral, ejeY(e, umbral));
    ctx.setLineDash([]);

    const bis = r.detalle?.biseccion;
    if (bis && bis.inicio_s !== null && bis.fin_s !== null) {
      const iters = bis.iteraciones;
      let a = bis.inicio_s;
      let b = bis.fin_s;
      if (iters.length > 0) {
        const idx = Math.min(iters.length - 1, Math.floor(p * iters.length));
        a = iters[idx].a_s;
        b = iters[idx].b_s;
      }
      if (p < 0.99 && a < b) {
        const xa = ejeX(e, a);
        const xb = Math.max(xa + 2, ejeX(e, b));
        ctx.save();
        ctx.fillStyle = color("umbral");
        ctx.globalAlpha = 0.14;
        ctx.fillRect(xa, e.arriba, xb - xa, e.abajo - e.arriba);
        ctx.restore();
      }
    }
  }

  // Etapa 2 y 3: curva simulada integrada con RK4
  if (etapa >= 2 && r.tiempo_s.length > 1) {
    const fraccion = etapa === 2 ? p : 1;
    const total = r.tiempo_s.length - 1;
    const avance = fraccion * total;
    const ultimo = Math.floor(avance);
    const resto = avance - ultimo;

    ctx.strokeStyle = color("acento");
    ctx.lineWidth = 2.6;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(ejeX(e, r.tiempo_s[0]), ejeY(e, r.temperatura_c[0]));
    for (let i = 1; i <= ultimo; i += 1) {
      ctx.lineTo(ejeX(e, r.tiempo_s[i]), ejeY(e, r.temperatura_c[i]));
    }
    let xPunta = ejeX(e, r.tiempo_s[ultimo]);
    let yPunta = ejeY(e, r.temperatura_c[ultimo]);
    if (ultimo < total && resto > 0) {
      const tInt =
        r.tiempo_s[ultimo] +
        (r.tiempo_s[ultimo + 1] - r.tiempo_s[ultimo]) * resto;
      const yInt =
        r.temperatura_c[ultimo] +
        (r.temperatura_c[ultimo + 1] - r.temperatura_c[ultimo]) * resto;
      xPunta = ejeX(e, tInt);
      yPunta = ejeY(e, yInt);
      ctx.lineTo(xPunta, yPunta);
    }
    ctx.stroke();

    if (etapa === 2 && fraccion < 0.995) {
      ctx.fillStyle = color("acento");
      punto(ctx, xPunta, yPunta, 4.5);
    }
  }

  ctx.fillStyle = color("medida");
  r.mediciones.tiempo_s.forEach((t, i) => {
    punto(ctx, ejeX(e, t), ejeY(e, r.mediciones.temperatura_c[i]), 3);
  });

  // Marcador final del cruce de bisección
  if (etapa === 3 && p >= 0.8 && r.cruce.tiempo_s !== null && umbralVisible) {
    ctx.fillStyle = color("umbral");
    punto(ctx, ejeX(e, r.cruce.tiempo_s), ejeY(e, umbral), 4.8);
  }
}
