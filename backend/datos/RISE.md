# Datos medidos de RISE

V. E. Ebrahimpour Ahmadi, H. A. Barestrand, J. Summers y C. Yilmaz, *Dataset for: Performance evaluation of two-phase direct-to-chip liquid cooling combined with air cooling for data centers*, Zenodo, 2026. [DOI 10.5281/zenodo.23237930](https://doi.org/10.5281/zenodo.23237930). [Artículo](https://doi.org/10.1016/j.csite.2026.107650).

La ficha publicada declara © 2026 RISE Research Institutes of Sweden y los autores, bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). El README interno conserva una nota de borrador de licencia. El MD5 del ZIP entregado corresponde al checksum de la ficha de Zenodo.

## Transformación

Se extraen las filas de `case_id=1` de `zenodo_package/data/ocp_air_cooling_5min.csv`. El caso usa refrigeración solo por aire, con consigna nominal de túnel de 25 °C y diferencia de presión nominal de 2 kPa. La consigna no sustituye la medición de aire en la entrada.

| Columna normalizada | Columna original |
|---|---|
| `tiempo_s` | `time_local`, segundos transcurridos desde la primera muestra del tramo |
| `potencia_w` | `cpu_power_W__srv1_cpu1` |
| `aire_c` | `server_inlet_temp_C__srv1` |
| `cpu_c` | `cpu_temp_C__srv1_cpu1` |

`rise_caso_1.csv` contiene 249 muestras del caso completo. `rise_demo.csv` conserva 19 muestras entre las 19:30 y las 21:00 del 31 de octubre de 2024, en hora local del archivo. No se interpolan las mediciones ni se asigna una zona horaria.

## Parámetros de demostración

Temperatura inicial de 86 °C. Resistencia efectiva de 0,516204869857 K/W, obtenida mediante el ajuste estacionario sin intercepto de la diferencia entre temperatura de la CPU y aire respecto de la potencia, con las primeras cinco observaciones del tramo. Capacidad de referencia de 340 J/K, tomada del estudio de Lin et al. y conservada sin ajuste debido a la resolución del muestreo. Paso de 10 s y umbral de 79 °C. Las primeras observaciones después del ajuste acotan el cruce descendente medido entre 1800 y 2100 s. Con un intervalo de muestreo de 300 s y sin documentación sobre si el valor es instantáneo o promediado, la diferencia exacta entre el cruce medido y el simulado no se puede determinar.
