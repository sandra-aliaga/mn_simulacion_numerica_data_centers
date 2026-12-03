"""Paleta de colores y configuracion tipografica IEEE compartida."""

import matplotlib.pyplot as plt

FUCSIA = "#8b1256"
TURQUESA = "#0d5c63"
COBRE = "#b84a14"
TINTA = "#1d1018"
GRIS = "#52454e"
LINEA = "#d7ccd3"


def aplicar_estilo_ieee() -> None:
    """Configura fuentes serif y grosores acordes a IEEEtran."""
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
