"""Figura 2: reconstruccion de potencia por spline cubico natural vs lineal."""

from pathlib import Path

import matplotlib.pyplot as plt

from .estilo import COBRE, FUCSIA, LINEA, TINTA, TURQUESA


def generar(datos: dict, destino: Path) -> None:
    d = datos["exp1_demo"]
    fig, ax = plt.subplots(figsize=(3.45, 2.35), constrained_layout=True)
    ax.plot(
        d["t_fina"],
        d["p_fina_holdout"],
        color=FUCSIA,
        lw=1.6,
        label="Spline cúbico natural",
    )
    ax.plot(
        d["t_fina"],
        d["p_lin_fina"],
        color=TURQUESA,
        lw=1.25,
        ls="--",
        label="Interpolación lineal",
    )
    ax.scatter(
        d["t_ent"], d["p_ent"], color=TINTA, s=18, zorder=4, label="Muestras de ajuste"
    )
    ax.scatter(
        d["t_val"],
        d["p_val"],
        facecolors="white",
        edgecolors=COBRE,
        linewidths=1.3,
        s=34,
        zorder=5,
        label="Muestras retiradas",
    )
    ax.set_xlabel("Tiempo (s)")
    ax.set_ylabel("Potencia de CPU (W)")
    ax.set_xlim(0, 5400)
    ax.set_ylim(63, 105)
    ax.grid(True, linestyle=":")
    ax.legend(
        frameon=True,
        facecolor="white",
        edgecolor=LINEA,
        loc="lower left",
        ncol=2,
        fontsize=7.1,
    )
    fig.savefig(destino, bbox_inches="tight")
    plt.close(fig)
