import { ejecutarSimulacion } from "./api";
import { descargarPlantillaCsv, exportarCsv, exportarPng } from "./exportar";
import { configurarOrigen, leerFormulario } from "./formulario";
import { crearGrafico } from "./grafico";
import { crearControlPasos } from "./pasos";
import type { Resultado } from "./tipos";

const formato = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 3 });
const preciso = new Intl.NumberFormat("es-PE", { maximumSignificantDigits: 4 });
const escribir = (id: string, texto: string) => {
  document.getElementById(id)!.textContent = texto;
};

function presentar(r: Resultado): void {
  const { maximo_analitico_c, rmse_c, cruce_analitico_s } = r.error;
  const instante = r.cruce.tiempo_s;
  const { desde_s, hasta_s } = r.cruce_medido;
  escribir("maxima", formato.format(r.maxima_c) + " °C");
  escribir(
    "cruce",
    instante === null ? "Sin cruce" : formato.format(instante) + " s",
  );
  escribir(
    "error-etiqueta",
    maximo_analitico_c !== null
      ? "Error máximo (analítico)"
      : rmse_c !== null
        ? "RMSE frente a mediciones"
        : "Constante térmica",
  );
  escribir(
    "error",
    maximo_analitico_c !== null
      ? preciso.format(maximo_analitico_c) + " °C"
      : rmse_c !== null
        ? formato.format(rmse_c) + " °C"
        : formato.format(r.constante_tiempo_s) + " s",
  );
  escribir(
    "resumen-origen",
    r.origen + " · " + r.muestras + " muestras · Potencia: " + r.tipo_potencia,
  );
  document.getElementById("leyenda-medida")!.hidden =
    r.mediciones.tiempo_s.length === 0;

  const detalles = ["Umbral " + formato.format(r.parametros.umbral_c) + " °C."];
  if (instante !== null)
    detalles.push(r.cruce.iteraciones + " iteraciones de bisección.");
  if (cruce_analitico_s !== null)
    detalles.push(
      "Cruce analítico " + formato.format(cruce_analitico_s) + " s.",
    );
  if (desde_s !== null && hasta_s !== null)
    detalles.push(
      "Cruce medido entre " +
        formato.format(desde_s) +
        " y " +
        formato.format(hasta_s) +
        " s.",
    );
  escribir("detalle-numerico", detalles.join(" "));
}

export function iniciarSimulador(): void {
  const formulario = document.querySelector<HTMLFormElement>(
    "#formulario-simulacion",
  )!;
  const canvas = document.querySelector<HTMLCanvasElement>("#grafico")!;
  const lectura = document.querySelector<HTMLElement>("#lectura-grafico")!;
  const boton = document.querySelector<HTMLButtonElement>("#simular")!;
  const csv = document.querySelector<HTMLButtonElement>("#descargar-csv")!;
  const png = document.querySelector<HTMLButtonElement>("#descargar-png")!;
  const plantilla = document.querySelector<HTMLButtonElement>(
    "#descargar-plantilla",
  );
  const estado = document.querySelector<HTMLElement>("#estado-simulacion")!;
  const dibujar = crearGrafico(canvas, lectura);
  const pasos = crearControlPasos(dibujar);
  let resultado: Resultado | null = null;
  let primeraCarga = true;

  formulario.addEventListener("change", (evento) => {
    if (evento.target === formulario.elements.namedItem("origen"))
      configurarOrigen(formulario);
    estado.textContent = "Entradas modificadas. Vuelve a simular.";
    estado.classList.remove("text-fallo");
  });
  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    if (boton.disabled) return;
    boton.disabled = csv.disabled = png.disabled = true;
    estado.textContent = "Calculando en GNU Octave…";
    estado.classList.remove("text-fallo");
    try {
      resultado = await ejecutarSimulacion(await leerFormulario(formulario));
      presentar(resultado);
      pasos.mostrar(resultado, !primeraCarga);
      primeraCarga = false;
      estado.textContent = "Simulación completada.";
      csv.disabled = png.disabled = false;
    } catch (fallo) {
      resultado = null;
      pasos.limpiar();
      dibujar(null);
      for (const campo of ["maxima", "cruce", "error"]) escribir(campo, "·");
      escribir("resumen-origen", "");
      escribir("detalle-numerico", "");
      estado.textContent =
        fallo instanceof Error ? fallo.message : "Error de simulación.";
      estado.classList.add("text-fallo");
    } finally {
      boton.disabled = false;
    }
  });
  csv.addEventListener("click", () => {
    if (resultado) exportarCsv(resultado);
  });
  png.addEventListener("click", () => {
    pasos.verResultadoFinal();
    exportarPng(canvas);
  });
  plantilla?.addEventListener("click", () => descargarPlantillaCsv());
  configurarOrigen(formulario);
  formulario.requestSubmit();
}
