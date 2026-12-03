"""Genera las figuras vectoriales (PDF) para el articulo IEEE desde resultados_experimentos.json."""

import json
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np

CARPETA = Path(__file__).resolve().parent / "figuras"
DATOS = json.loads((CARPETA / "resultados_experimentos.json").read_text(encoding="utf-8"))

FUCSIA = "#8b1256"
TURQUESA = "#0d5c63"
COBRE = "#b84a14"
GRIS = "#52454e"
LINEA = "#d7ccd3"

plt.rcParams.update(
    {
        "font.family": "serif",
        "font.serif": ["Nimbus Roman", "Times New Roman", "DejaVu Serif"],
        "font.size": 8.5,
        "axes.labelsize": 8.5,
        "axes.titlesize": 9,
        "xtick.labelsize": 8,
        "ytick.labelsize": 8,
        "legend.fontsize": 7.8,
        "axes.edgecolor": GRIS,
        "axes.linewidth": 0.7,
        "grid.color": LINEA,
        "grid.linewidth": 0.55,
        "pdf.fonttype": 42,
    }
)


def figura_interpolacion() -> None:
    d = DATOS["exp1_demo"]
    fig, ax = plt.subplots(figsize=(3.45, 2.35), constrained_layout=True)
    ax.plot(d["t_fina"], d["p_fina_holdout"], color=FUCSIA, lw=1.6, label="Spline cúbico natural")
    ax.plot(
        d["t_fina"],
        d["p_lin_fina"],
        color=TURQUESA,
        lw=1.25,
        ls="--",
        label="Interpolación lineal",
    )
    ax.scatter(
        d["t_ent"],
        d["p_ent"],
        color="#1d1018",
        s=18,
        zorder=4,
        label="Muestras de ajuste",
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
    fig.savefig(CARPETA / "fig_interpolacion.pdf", bbox_inches="tight")
    plt.close(fig)


def figura_convergencia_y_sensibilidad() -> None:
    conv = DATOS["referencia"]["convergencia"]
    hs = np.array([r["h_s"] for r in conv], dtype=float)
    errs = np.array([r["err_max_malla_gruesa_c"] for r in conv], dtype=float)
    ref_o4 = errs[0] * (hs / hs[0]) ** 4

    sens = DATOS["sensibilidad"]
    ta = np.array(sens["aire_c"], dtype=float)
    t_num = np.array(sens["t_cruce_num_s"], dtype=float)
    t_ana = np.array(sens["t_cruce_ana_s"], dtype=float)

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(7.05, 2.45), constrained_layout=True)

    # Panel (a): Convergencia log-log RK4
    ax1.loglog(hs, errs, "o-", color=FUCSIA, lw=1.7, ms=5, label="Error máximo RK4")
    ax1.loglog(
        hs,
        ref_o4,
        "--",
        color=TURQUESA,
        lw=1.3,
        label="Pendiente teórica $O(h^4)$",
    )
    for h_i, e_i in zip(hs, errs):
        ax1.annotate(
            f"{e_i:.2e}",
            (h_i, e_i),
            textcoords="offset points",
            xytext=(0, 7),
            ha="center",
            fontsize=7.3,
            color="#1d1018",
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

    # Panel (b): Sensibilidad del cruce al aire de entrada (ASHRAE 18-27 C)
    ax2.axvspan(18, 27, color="#e2f1f2", alpha=0.55, label="Rango ASHRAE (18–27 °C)")
    ax2.plot(ta, t_ana, "-", color=TURQUESA, lw=1.6, label="Referencia analítica")
    ax2.scatter(ta, t_num, color=FUCSIA, s=24, zorder=4, label="Simulación RK4 + bisección")
    ax2.annotate(
        f"{t_num[0]:.1f} s",
        (ta[0], t_num[0]),
        textcoords="offset points",
        xytext=(10, -4),
        fontsize=7.5,
        color="#1d1018",
    )
    ax2.annotate(
        f"{t_num[-1]:.1f} s",
        (ta[-1], t_num[-1]),
        textcoords="offset points",
        xytext=(-26, 8),
        fontsize=7.5,
        color="#1d1018",
    )
    ax2.set_xlabel("Temperatura del aire de entrada (°C)")
    ax2.set_ylabel("Tiempo hasta umbral de 51 °C (s)")
    ax2.set_title("(b) Sensibilidad del cruce al aire de entrada")
    ax2.set_xlim(17.5, 27.5)
    ax2.set_ylim(50, 290)
    ax2.grid(True, linestyle=":")
    ax2.legend(frameon=True, facecolor="white", edgecolor=LINEA, loc="upper right")

    fig.savefig(CARPETA / "fig_convergencia_sensibilidad.pdf", bbox_inches="tight")
    plt.close(fig)


def figura_rise_contraste() -> None:
    d = DATOS["rise_demo"]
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
    ax.plot(d["tiempo_s"], d["temperatura_c"], color=FUCSIA, lw=1.7, label="Simulada (RK4)")
    ax.scatter(d["t_med"], d["cpu_med"], color=TURQUESA, s=20, zorder=4, label="Medida (CPU1)")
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
    fig.savefig(CARPETA / "fig_rise_contraste.pdf", bbox_inches="tight")
    plt.close(fig)


if __name__ == "__main__":
    figura_interpolacion()
    figura_convergencia_y_sensibilidad()
    figura_rise_contraste()
    print("Figuras PDF generadas en", CARPETA)
