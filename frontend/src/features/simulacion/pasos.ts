import type { EstadoVisual, Etapa, Resultado } from "./tipos";

const num = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 3 });
const coef = new Intl.NumberFormat("es-PE", { maximumSignificantDigits: 4 });
const duraciones: Record<Etapa, number> = { 1: 750, 2: 1150, 3: 900 };
const descripciones: Record<Etapa, string> = {
  1: "Etapa 1/3 · Muestras de entrada e interpolación por spline cúbico natural.",
  2: "Etapa 2/3 · Integración del balance térmico mediante Runge-Kutta de cuarto orden.",
  3: "Etapa 3/3 · Búsqueda del primer cruce del umbral por bisección.",
};

function crearFila(celdas: string[]): HTMLTableRowElement {
  const tr = document.createElement("tr");
  celdas.forEach((texto, indice) => {
    const celda = document.createElement(indice === 0 ? "th" : "td");
    if (indice === 0) celda.setAttribute("scope", "row");
    celda.textContent = texto;
    tr.append(celda);
  });
  return tr;
}

function llenarTabla(
  tbody: HTMLElement,
  filas: string[][],
  vacio: string,
): void {
  tbody.replaceChildren();
  if (filas.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 9;
    td.className = "py-3 font-sans text-secundario";
    td.textContent = vacio;
    tr.append(td);
    tbody.append(tr);
    return;
  }
  for (const fila of filas) tbody.append(crearFila(fila));
}

function pintarTablas(r: Resultado): void {
  const { spline, rk4, biseccion } = r.detalle;
  document.getElementById("resumen-spline")!.textContent =
    `${spline.nodos_entrada} nodos de entrada -> ${spline.tramos_totales} tramos cúbicos evaluados en ${spline.puntos_malla} puntos. Potencia interpolada entre ${num.format(spline.potencia_min_w)} y ${num.format(spline.potencia_max_w)} W.`;
  llenarTabla(
    document.getElementById("tabla-spline")!,
    spline.tramos.map((t) => [
      String(t.tramo),
      `${num.format(t.t_inicio_s)}–${num.format(t.t_fin_s)}`,
      num.format(t.p_a),
      coef.format(t.p_b),
      coef.format(t.p_c),
      coef.format(t.p_d),
      num.format(t.aire_inicio_c),
    ]),
    "Sin tramos disponibles.",
  );

  document.getElementById("resumen-rk4")!.textContent =
    `${rk4.pasos_totales} pasos integrados con h entre ${num.format(rk4.h_min_s)} y ${num.format(rk4.h_max_s)} s (τ = ${num.format(r.constante_tiempo_s)} s). Se muestran pasos representativos con sus cuatro pendientes k1–k4.`;
  llenarTabla(
    document.getElementById("tabla-rk4")!,
    rk4.muestras.map((m) => [
      String(m.paso),
      num.format(m.t_s),
      num.format(m.h_s),
      num.format(m.potencia_w),
      coef.format(m.k1),
      coef.format(m.k2),
      coef.format(m.k3),
      coef.format(m.k4),
      num.format(m.siguiente_c),
    ]),
    "Sin pasos integrados.",
  );

  const resumenBis = document.getElementById("resumen-biseccion")!;
  if (r.cruce.estado === "detectado" && r.cruce.tiempo_s !== null) {
    const intervalo =
      biseccion.inicio_s !== null && biseccion.fin_s !== null
        ? `[${num.format(biseccion.inicio_s)}, ${num.format(biseccion.fin_s)}] s`
        : "nodo exacto";
    if (r.cruce.iteraciones === 0 && r.cruce.ancho_s === 0) {
      resumenBis.textContent =
        "El umbral se alcanza en un nodo, a los " +
        num.format(r.cruce.tiempo_s) +
        " s.";
    } else {
      resumenBis.textContent = `Cambio de signo en ${intervalo} para umbral ${num.format(r.parametros.umbral_c)} °C. Cruce estimado: ${num.format(r.cruce.tiempo_s)} s (${r.cruce.iteraciones} iteraciones, ancho final ${coef.format(r.cruce.ancho_s ?? 0)} s).`;
    }
  } else {
    resumenBis.textContent = `No se detectó cambio de signo para el umbral de ${num.format(r.parametros.umbral_c)} °C dentro del intervalo simulado.`;
  }
  llenarTabla(
    document.getElementById("tabla-biseccion")!,
    biseccion.iteraciones.map((it) => [
      String(it.iteracion),
      num.format(it.a_s),
      num.format(it.b_s),
      num.format(it.medio_s),
      coef.format(it.g_medio_c),
      coef.format(it.ancho_s),
    ]),
    r.cruce.estado === "detectado"
      ? r.cruce.ancho_s === 0
        ? "El umbral coincide con un nodo de la malla RK4."
        : "El intervalo inicial ya cumple la tolerancia."
      : "Sin cruce detectable en la trayectoria calculada.",
  );
}

function pintarConsola(r: Resultado, etapaActiva: Etapa): void {
  const contenedor = document.getElementById("consola-octave")!;
  contenedor.replaceChildren();
  let etapaLinea: Etapa = 1;
  for (const linea of r.detalle.consola) {
    if (linea.includes("[1/3]")) etapaLinea = 1;
    else if (linea.includes("[2/3]")) etapaLinea = 2;
    else if (linea.includes("[3/3]")) etapaLinea = 3;
    const p = document.createElement("p");
    p.textContent = linea;
    if (etapaLinea > etapaActiva) p.className = "opacity-35";
    else if (etapaLinea === etapaActiva) p.className = "text-white font-medium";
    contenedor.append(p);
  }
}

export function crearControlPasos(
  dibujar: (datos: Resultado | null, visual?: EstadoVisual) => void,
) {
  const tabs = Array.from(
    document.querySelectorAll<HTMLButtonElement>("#lista-pasos [role='tab']"),
  );
  const paneles = [1, 2, 3].map((n) =>
    document.getElementById(`panel-paso-${n}`)!,
  );
  const btnReproducir =
    document.querySelector<HTMLButtonElement>("#reproducir-pasos")!;
  const btnFinal = document.querySelector<HTMLButtonElement>("#ver-final")!;
  const subtitulo = document.getElementById("subtitulo-paso")!;
  const etiquetaGrafico = document.getElementById("etapa-grafico")!;
  const tituloGrafico = document.getElementById("titulo-grafico")!;
  const textoCurva = document.getElementById("texto-curva")!;
  const textoMedidas = document.getElementById("texto-medidas")!;
  const leyendaMedida = document.getElementById("leyenda-medida")!;
  const leyendaUmbral = document.getElementById("leyenda-umbral")!;
  const lienzo = document.getElementById("grafico")!;

  let resultado: Resultado | null = null;
  let etapaActual: Etapa = 3;
  let animacionId: number | null = null;
  let reproduciendo = false;

  const reducirMovimiento = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function detenerAnimacion(): void {
    if (animacionId !== null) {
      cancelAnimationFrame(animacionId);
      animacionId = null;
    }
    reproduciendo = false;
    btnReproducir.textContent = "Reproducir";
  }

  function seleccionarEtapa(etapa: Etapa, progreso = 1): void {
    etapaActual = etapa;
    tabs.forEach((tab, i) => {
      const activa = i + 1 === etapa;
      tab.setAttribute("aria-selected", String(activa));
      tab.tabIndex = activa ? 0 : -1;
      if (activa) {
        tab.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    });
    paneles.forEach((panel, i) => {
      const activa = i + 1 === etapa;
      if (activa) {
        panel.removeAttribute("hidden");
      } else {
        panel.setAttribute("hidden", "until-found");
      }
    });
    subtitulo.textContent = descripciones[etapa];
    etiquetaGrafico.textContent =
      etapa === 1
        ? "Paso 1/3 · Spline"
        : etapa === 2
          ? "Paso 2/3 · RK4"
          : "Paso 3/3 · Bisección";
    if (resultado) {
      const esPotencia = etapa === 1;
      tituloGrafico.textContent = esPotencia
        ? "Interpolación de potencia"
        : "Temperatura en el tiempo";
      textoCurva.textContent = esPotencia ? "Potencia interpolada" : "Simulada";
      textoMedidas.textContent = esPotencia ? "Potencia de entrada" : "Medida";
      leyendaMedida.hidden =
        !esPotencia && resultado.mediciones.tiempo_s.length === 0;
      leyendaUmbral.hidden = etapa !== 3;
      lienzo.setAttribute(
        "aria-label",
        esPotencia
          ? "Potencia interpolada en el tiempo"
          : "Temperatura del procesador en el tiempo",
      );
      pintarConsola(resultado, etapa);
      dibujar(resultado, { etapa, progreso });
    }
  }

  function reproducirSecuencia(): void {
    if (!resultado) return;
    detenerAnimacion();
    if (reducirMovimiento()) {
      seleccionarEtapa(3, 1);
      return;
    }
    reproduciendo = true;
    btnReproducir.textContent = "Pausar";
    const inicio = performance.now();
    const total = duraciones[1] + duraciones[2] + duraciones[3];

    const cuadro = (ahora: number) => {
      if (!reproduciendo || !resultado) return;
      const transcurrido = ahora - inicio;
      if (transcurrido < duraciones[1]) {
        seleccionarEtapa(1, transcurrido / duraciones[1]);
      } else if (transcurrido < duraciones[1] + duraciones[2]) {
        seleccionarEtapa(2, (transcurrido - duraciones[1]) / duraciones[2]);
      } else if (transcurrido < total) {
        seleccionarEtapa(
          3,
          (transcurrido - duraciones[1] - duraciones[2]) / duraciones[3],
        );
      } else {
        detenerAnimacion();
        seleccionarEtapa(3, 1);
        return;
      }
      animacionId = requestAnimationFrame(cuadro);
    };
    animacionId = requestAnimationFrame(cuadro);
  }

  tabs.forEach((tab, indice) => {
    const etapa = (indice + 1) as Etapa;
    tab.addEventListener("click", () => {
      detenerAnimacion();
      seleccionarEtapa(etapa, 1);
    });
    tab.addEventListener("keydown", (evento) => {
      let destino: number | null = null;
      if (evento.key === "ArrowRight") destino = (indice + 1) % tabs.length;
      else if (evento.key === "ArrowLeft")
        destino = (indice - 1 + tabs.length) % tabs.length;
      else if (evento.key === "Home") destino = 0;
      else if (evento.key === "End") destino = tabs.length - 1;
      if (destino === null) return;
      evento.preventDefault();
      detenerAnimacion();
      tabs[destino].focus();
      seleccionarEtapa((destino + 1) as Etapa, 1);
    });
  });

  paneles.forEach((panel, indice) => {
    panel.addEventListener("beforematch", () => {
      detenerAnimacion();
      seleccionarEtapa((indice + 1) as Etapa, 1);
    });
  });

  btnReproducir.addEventListener("click", () => {
    if (reproduciendo) {
      detenerAnimacion();
      if (resultado) dibujar(resultado, { etapa: etapaActual, progreso: 1 });
    } else {
      reproducirSecuencia();
    }
  });

  function verResultadoFinal(): void {
    detenerAnimacion();
    seleccionarEtapa(3, 1);
  }
  btnFinal.addEventListener("click", verResultadoFinal);

  return {
    verResultadoFinal,
    mostrar(datos: Resultado, animar: boolean): void {
      detenerAnimacion();
      resultado = datos;
      btnReproducir.disabled = btnFinal.disabled = false;
      pintarTablas(datos);
      if (animar && !reducirMovimiento()) {
        reproducirSecuencia();
      } else {
        seleccionarEtapa(3, 1);
      }
    },
    limpiar(): void {
      detenerAnimacion();
      resultado = null;
      btnReproducir.disabled = btnFinal.disabled = true;
      etiquetaGrafico.textContent = "";
      document.getElementById("consola-octave")!.replaceChildren();
    },
  };
}
