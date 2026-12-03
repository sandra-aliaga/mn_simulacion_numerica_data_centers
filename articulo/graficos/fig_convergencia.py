"""Figura 3: convergencia O(h^4) de RK4 y sensibilidad en rango ASHRAE."""

from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np

from .estilo import FUCSIA, LINEA, TINTA, TURQUESA


def generar(datos: dict, destino: Path) -> None:
    conv = datos["referencia"]["convergencia"]
    hs = np.array([r["h_s"] for r in conv], dtype=float)
    errs = np.array([r["err_max_malla_gruesa_c"] for r in conv], dtype=float)
    ref_o4 = errs[0] * (hs / hs[0]) ** 4

    sens = datos["sensibilidad"]
    ta = np.array(sens["aire_c"], dtype=float)
    t_num = np.array(sens["t_cruce_num_s"], dtype=float)
    t_ana = np.array(sens["t_cruce_ana_s"], dtype=float)

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(7.05, 2.45), constrained_layout=True)

    ax1.loglog(hs, errs, "o-", color=FUCSIA, lw=1.7, ms=5, label="Error máximo RK4")
    ax1.loglog(
        hs, ref_o4, "--", color=TURQUESA, lw=1.3, label="Pendiente teórica $O(h^4)$"
    )
    for h_i, e_i in zip(hs, errs, strict=True):
        ax1.annotate(
            f"{e_i:.2e}",
            (h_i, e_i),
            textcoords="offset points",
            xytext=(0, 7),
            ha="center",
            fontsize=7.3,
            color=TINTA,
        )
    ax1.set_xticks(hs)
    ax1.get_xaxis().set_major_formatter(plt.ScalarFormatter())
    ax1.xaxis.set_minor_formatter(plt.NullFormatter())
    ax1.set_xlabel("Tamaño de paso h (s)")
    ax1.set_ylabel("Error absoluto máximo (°C)")
    ax1.set_title("(a) Convergencia de RK4 en malla gruesa")
    ax1.set_xlim(4.2, 24)
    ax1.set_ylim(8e-8, 2.5e-4)
    ax1.grid(True, which="both", linestyle=":")
    ax1.legend(frameon=True, facecolor="white", edgecolor=LINEA, loc="lower right")

    ax2.axvspan(18, 27, color="#e2f1f2", alpha=0.55, label="Rango ASHRAE (18–27 °C)")
    ax2.plot(ta, t_ana, "-", color=TURQUESA, lw=1.6, label="Referencia analítica")
    ax2.scatter(
        ta, t_num, color=FUCSIA, s=24, zorder=4, label="Simulación RK4 + bisección"
    )
    ax2.annotate(
        f"{t_num[0]:.1f} s",
        (ta[0], t_num[0]),
        textcoords="offset points",
        xytext=(10, -4),
        fontsize=7.5,
        color=TINTA,
    )
    ax2.annotate(
        f"{t_num[-1]:.1f} s",
        (ta[-1], t_num[-1]),
        textcoords="offset points",
        xytext=(-26, 8),
        fontsize=7.5,
        color=TINTA,
    )
    ax2.set_xlabel("Temperatura del aire de entrada (°C)")
    ax2.set_ylabel("Tiempo hasta umbral de 51 °C (s)")
    ax2.set_title("(b) Sensibilidad del cruce al aire de entrada")
    ax2.set_xlim(17.5, 27.5)
    ax2.set_ylim(50, 290)
    ax2.grid(True, linestyle=":")
    ax2.legend(frameon=True, facecolor="white", edgecolor=LINEA, loc="upper right")

    fig.savefig(destino, bbox_inches="tight")
    plt.close(fig)
