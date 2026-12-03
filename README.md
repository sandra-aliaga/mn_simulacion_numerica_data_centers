# Simulador térmico de un servidor

Trabajo final individual de Métodos Numéricos, versión C. El artículo estudia la respuesta térmica de una CPU refrigerada por aire mediante spline cúbico natural, Runge–Kutta de cuarto orden y bisección.

## Artículo

El borrador editable está en [articulo.tex](articulo/articulo.tex) y las referencias se mantienen en [referencias.bib](articulo/referencias.bib). La subcarpeta de la plantilla contiene la clase IEEEtran, su manual y el estilo de BibTeX IEEEtran 1.14.

Desde esta carpeta se puede compilar con el siguiente comando.

    make pdf

La compilación usa XeLaTeX, BibTeX y las fuentes Nimbus Roman y FreeSerif. El PDF se genera en [articulo/articulo.pdf](articulo/articulo.pdf).

## Próxima etapa

Implementar los tres métodos en GNU Octave 11.3.0 y verificarlos con el caso de referencia del artículo antes de integrar las mediciones del ensayo de RISE. El protocolo de evaluación del artículo define las comprobaciones que se usarán para redactar los resultados.
