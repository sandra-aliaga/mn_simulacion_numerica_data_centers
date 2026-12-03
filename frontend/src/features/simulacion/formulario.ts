import type { Origen, Solicitud } from "./tipos";

const limiteArchivo = 200_000;

const origenes: Record<
  Origen,
  { texto: string; valores: Record<string, number | null> }
> = {
  constante: {
    texto: "Entradas constantes con solución analítica.",
    valores: { resistencia_kw: 0.34, inicial_c: 42, paso_s: 20, umbral_c: 51 },
  },
  rise_aire: {
    texto: "19 mediciones de la misma CPU, separadas por 300 s.",
    valores: {
      resistencia_kw: 0.5162048698572628,
      inicial_c: null,
      paso_s: 10,
      umbral_c: 79,
    },
  },
  bmc_estres: {
    texto: "Ensayo medido. La potencia corresponde al servidor completo.",
    valores: {
      resistencia_kw: 0.025,
      inicial_c: null,
      paso_s: 5,
      umbral_c: 42,
    },
  },
  sintetico: {
    texto: "Perfil de prueba con cambios de carga ficticios.",
    valores: { resistencia_kw: 0.34, inicial_c: 43, paso_s: 10, umbral_c: 55 },
  },
  archivo: {
    texto:
      "Carga las muestras con los encabezados indicados en Métodos y datos.",
    valores: {
      resistencia_kw: 0.34,
      inicial_c: null,
      paso_s: 10,
      umbral_c: 51,
    },
  },
};

export function configurarOrigen(formulario: HTMLFormElement): void {
  const seleccion = formulario.elements.namedItem(
    "origen",
  ) as HTMLSelectElement;
  const origen = seleccion.value as Origen;
  const opciones = origenes[origen];
  const carga = document.querySelector<HTMLElement>("#carga-csv")!;
  const constantes = document.querySelector<HTMLFieldSetElement>(
    "#entradas-constantes",
  )!;
  const archivo = formulario.elements.namedItem("archivo") as HTMLInputElement;
  carga.hidden = origen !== "archivo";
  archivo.required = origen === "archivo";
  constantes.disabled = origen !== "constante";
  constantes.hidden = origen !== "constante";
  document.querySelector("#detalle-origen")!.textContent = opciones.texto;
  for (const [nombre, valor] of Object.entries(opciones.valores)) {
    const campo = formulario.elements.namedItem(nombre) as HTMLInputElement;
    campo.value = valor === null ? "" : String(valor);
  }
  (formulario.elements.namedItem("capacidad_jk") as HTMLInputElement).value =
    "340";
}

export async function leerFormulario(
  formulario: HTMLFormElement,
): Promise<Solicitud> {
  const campos = new FormData(formulario);
  const numero = (nombre: string) => Number(campos.get(nombre));
  const origen = campos.get("origen") as Origen;
  const solicitud: Solicitud = {
    origen,
    parametros: {
      resistencia_kw: numero("resistencia_kw"),
      capacidad_jk: numero("capacidad_jk"),
      paso_s: numero("paso_s"),
      inicial_c: campos.get("inicial_c") === "" ? null : numero("inicial_c"),
      umbral_c: numero("umbral_c"),
      tolerancia_s: numero("tolerancia_s"),
    },
  };

  if (origen === "constante") {
    solicitud.condiciones = {
      potencia_w: numero("potencia_w"),
      aire_c: numero("aire_c"),
      duracion_s: numero("duracion_s"),
    };
  }
  if (origen === "archivo") {
    const archivo = campos.get("archivo");
    if (!(archivo instanceof File) || archivo.size === 0)
      throw new Error("Selecciona un archivo CSV con muestras.");
    if (archivo.size > limiteArchivo)
      throw new Error("El CSV debe ocupar como máximo 200 kB.");
    solicitud.contenido_csv = await archivo.text();
  }
  return solicitud;
}
