"""Orquestador que genera las figuras PDF del articulo IEEE."""

import json
from pathlib import Path

from graficos import fig_convergencia, fig_interpolacion, fig_rise
from graficos.estilo import aplicar_estilo_ieee

CARPETA = Path(__file__).resolve().parent / "figuras"


def main() -> None:
    aplicar_estilo_ieee()
    datos = json.loads(
        (CARPETA / "resultados_experimentos.json").read_text(encoding="utf-8")
    )
    fig_interpolacion.generar(datos, CARPETA / "fig_interpolacion.pdf")
    fig_convergencia.generar(datos, CARPETA / "fig_convergencia_sensibilidad.pdf")
    fig_rise.generar(datos, CARPETA / "fig_rise_contraste.pdf")
    print("Figuras PDF generadas en", CARPETA)


if __name__ == "__main__":
    main()
