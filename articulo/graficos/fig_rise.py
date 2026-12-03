"""Figura 4: contraste experimental sobre el tramo de demostracion de RISE."""

from pathlib import Path

import matplotlib.pyplot as plt

from .estilo import COBRE, FUCSIA, LINEA, TURQUESA


def generar(datos: dict, destino: Path) -> None:
    d = datos["rise_demo"]
    fig, ax = plt.subplots(figsize=(3.45, 2.45), constrained_layout=True)

    ax.axvspan(0, 1200, color="#f7e6f0", alpha=0.55, label="Tramo de ajuste de R")
    ax.axvspan(
        d["cruce_med_desde_s"],
        d["cruce_med_hasta_s"],
        color="#e2f1f2",
        alpha=0.85,
        label="Cruce medido [1800, 2100] s",
    )
    ax.axhline(79, color=COBRE, lw=1.2, ls="--", label="Umbral (79 °C)")
    ax.plot(
        d["tiempo_s"], d["temperatura_c"], color=FUCSIA, lw=1.7, label="Simulada (RK4)"
    )
    ax.scatter(
        d["t_med"], d["cpu_med"], color=TURQUESA, s=20, zorder=4, label="Medida (CPU1)"
    )
    ax.scatter(
        [d["cruce_sim_s"]],
        [79],
        color=COBRE,
        s=34,
        zorder=5,
        label=f"Cruce sim. ({d['cruce_sim_s']:.1f} s)",
    )

    ax.set_xlabel("Tiempo (s)")
    ax.set_ylabel("Temperatura de CPU (°C)")
    ax.set_xlim(0, 5400)
    ax.set_ylim(71, 89)
    ax.grid(True, linestyle=":")
    ax.legend(
        frameon=True,
        facecolor="white",
        edgecolor=LINEA,
        loc="upper right",
        fontsize=6.9,
        ncol=1,
    )
    fig.savefig(destino, bbox_inches="tight")
    plt.close(fig)
