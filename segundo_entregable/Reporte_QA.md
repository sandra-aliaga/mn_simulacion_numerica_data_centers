# Reporte de control de calidad de la beta

- **Proyecto:** Simulación numérica de la respuesta térmica de un servidor refrigerado por aire.
- **Versión:** 0.9 beta.
- **Entorno de verificación:** GNU Octave 11.3.0, Python 3.13, Node.js 26, Astro y FastAPI.

## Alcance

La beta permite elegir entradas constantes, abrir un ensayo medido, probar datos sintéticos y cargar un CSV. El núcleo calcula las entradas interpoladas, la respuesta térmica y el primer cruce detectable del umbral. La interfaz presenta la curva, sus indicadores y las opciones de exportación.

## Verificación matemática

El spline se comprobó con nodos no equidistantes. La prueba verifica la reproducción de los datos, la primera y la segunda derivadas en las uniones y la segunda derivada nula en ambos extremos. Se verificó también el caso de dos muestras.

Para RK4 y bisección se usó el caso de entradas constantes del perfil, con equilibrio de 59 °C y cruce analítico de 87,13602035 s. El error máximo de temperatura se obtuvo frente a la solución analítica en la malla de cada ejecución. Los tres máximos se producen cerca de la misma región del transitorio.

| Paso máximo (s) | Error máximo de temperatura (°C) | Instante de cruce (s) |
| --- | --- | --- |
| 20 | 0,0000539137 | 87,1484375 |
| 10 | 0,0000031345 | 87,1484375 |
| 5 | 0,0000001891 | 87,1484375 |

El ancho final del intervalo de bisección fue 0,078125 s con una tolerancia de 0,1 s. A esa tolerancia las tres ejecuciones terminan en el mismo punto medio. Se incluyen pruebas de igualdad inicial y ausencia de cruce.

## Integración y datos

- **API.** Pasaron cinco pruebas que ejercitan FastAPI mediante ASGI y realizan cálculos con el proceso real de Octave. Incluyen el caso analítico, RISE, BMCData, la carga de CSV con un umbral fuera de rango y cinco entradas inválidas.
- **RISE.** Con resistencia efectiva de 0,516204869857 K/W, capacidad de referencia de 340 J/K, paso de 10 s y umbral de 79 °C, el cálculo estima el cruce a los 2205,8984 s. Las lecturas lo acotan entre 1800 y 2100 s. En las 14 muestras posteriores al ajuste de la resistencia, el RMSE es 2,060846 °C. La separación de 300 s entre mediciones limita la resolución del cruce observado. [Procedencia del caso](../backend/datos/RISE.md).
- **BMCData.** Se verificó la lectura del ensayo alternativo de 55 puntos y la identificación de la potencia como consumo del servidor completo. Se conserva como ejemplo separado.
- **Frontend.** Pasaron el formato, la comprobación de tipos y la compilación estática. Se comprobó además el flujo completo en navegador (Playwright con Firefox en escritorio 1366×900 y móvil 390×844) contra FastAPI en ejecución local: caso de referencia, RISE, BMCData, escenario sin cruce y carga directa de `rise_demo.csv`, sin errores ni advertencias en consola.

## Registro de incidencias y pendientes

| Observación | Estado | Resolución o siguiente comprobación |
| --- | --- | --- |
| La potencia del ensayo alternativo corresponde al servidor completo. | Documentada | La interfaz identifica la procedencia. El caso principal usa la potencia de la CPU en RISE. |
| El muestreo de RISE limita la estimación del transitorio. | Documentada | Se informa el intervalo de cruce observado y se conserva la capacidad publicada como referencia. |
| Espaciado antes del enlace en el pie de «Métodos y datos» y solapamiento de controles numéricos nativos en valores decimales largos. | Resuelta en beta | Se corrigió el espacio en `Guia.astro` y se ocultaron los controles numéricos nativos en `global.css`, comprobado en navegador. |
| Verificación de construcción y ejecución de la imagen Docker. | Pendiente en entorno de despliegue | La interfaz y la API se verificaron en ejecución local y mediante ASGI; la construcción de la imagen y el despliegue con puerto público se comprueban en el servidor de destino. |

Para repetir las verificaciones desde la raíz, ejecutar:

    make verificar
