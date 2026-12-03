import type { Resultado, Solicitud } from "./tipos";

export async function ejecutarSimulacion(
  solicitud: Solicitud,
): Promise<Resultado> {
  let respuesta: Response;
  try {
    respuesta = await fetch("/api/simular", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(solicitud),
    });
  } catch {
    throw new Error("No se pudo conectar con el servicio de simulación.");
  }

  const datos = await respuesta.json().catch(() => null);
  if (!respuesta.ok || !datos) {
    if (typeof datos?.detail === "string") throw new Error(datos.detail);
    if (respuesta.status === 422)
      throw new Error("Revisa el formato y rango de los parámetros.");
    throw new Error(
      "El servicio no devolvió un resultado. Vuelve a intentarlo.",
    );
  }
  return datos as Resultado;
}
