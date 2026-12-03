# Simulador térmico de un servidor

Trabajo final de Métodos Numéricos, versión C. La plataforma calcula la respuesta de una CPU refrigerada por aire y ubica el primer cruce detectable de un umbral mediante spline cúbico natural, Runge-Kutta de cuarto orden y bisección.

## Organización

| Carpeta | Contenido |
| --- | --- |
| [primer_entregable](primer_entregable/) | Perfil del proyecto en PDF. |
| [frontend](frontend/) | Astro y TypeScript. Formulario, gráfica y exportaciones se organizan por función. Los tokens de color se declaran en [global.css](frontend/src/styles/global.css) con Tailwind. |
| [backend/app](backend/app/) | FastAPI. Valida la solicitud de simulación y administra la ejecución de Octave. |
| [backend/octave](backend/octave/) | Rutinas numéricas en archivos .m y verificación matemática. |
| [backend/datos](backend/datos/) | CSV de prueba, datos originales y scripts de preparación. |
| [segundo_entregable](segundo_entregable/) | Reporte de control de calidad de la beta. |
| [articulo](articulo/) | Borrador en LaTeX y BibTeX para el tercer entregable. |

## Ejecutar la plataforma

Se requiere GNU Octave con el ejecutable `octave-cli`, Python 3.13, `uv` y Node.js 24 o una versión compatible con Astro. Para las verificaciones de formato se utiliza Ruff.

    make instalar
    make ejecutar

Abrir [http://127.0.0.1:8000](http://127.0.0.1:8000). La vista inicial muestra el caso de entradas constantes. Al elegir **RISE**, se usan 19 mediciones de una CPU refrigerada por aire. Para la demostración se puede cargar ese mismo [CSV](backend/datos/ejemplos/rise_demo.csv), usar resistencia 0,516204869857 K/W, capacidad 340 J/K, paso de 10 s y umbral de 79 °C. El archivo incluye la temperatura inicial medida. [Procedencia de RISE](backend/datos/RISE.md).

El CSV de entrada requiere `tiempo_s,potencia_w,aire_c`. Se admite una cuarta columna opcional `cpu_c` para comparar la trayectoria simulada con mediciones. Cuando la primera lectura de CPU no está disponible, el formulario requiere una temperatura inicial. Se pueden exportar la trayectoria en CSV y la gráfica en PNG.

Para trabajar en el frontend con recarga automática, ejecutar `make api` en una terminal y `npm --prefix frontend run dev` en otra. Astro reenvía las solicitudes de la interfaz a FastAPI.

## Verificación y despliegue

    make verificar

El comando comprueba formato, compila Astro, ejecuta las pruebas de Octave y verifica la API con solicitudes ASGI. El reporte de QA describe la evidencia y las comprobaciones que corresponden al entorno de despliegue.

El Dockerfile agrupa Astro, FastAPI, Octave y los CSV de demostración en una imagen. El servidor publica la interfaz estática y la ruta `POST /api/simular` en el mismo puerto.

    docker build -t simulador-termico .
    docker run --rm -p 8000:8000 simulador-termico

## Artículo

    make pdf

La compilación usa XeLaTeX, BibTeX, Nimbus Roman y FreeSerif. El [PDF](articulo/articulo.pdf) se genera en la carpeta del [LaTeX editable](articulo/articulo.tex).

### Código para la defensa

`make experimentos` ejecuta [experimentos.m](articulo/experimentos.m) y genera las gráficas del artículo a partir de sus resultados.

| Si el docente pide ver… | Archivo |
| --- | --- |
| Construcción y evaluación del spline cúbico natural | [spline_natural.m](backend/octave/spline_natural.m), [evaluar_spline.m](backend/octave/evaluar_spline.m) |
| Las cuatro pendientes de Runge-Kutta | [paso_rk4.m](backend/octave/paso_rk4.m) |
| El encierro y la búsqueda del primer cruce | [malla_tiempo.m](backend/octave/malla_tiempo.m), [cruce_biseccion.m](backend/octave/cruce_biseccion.m) |
| Cómo se conectan los tres métodos | [respuesta_termica.m](backend/octave/respuesta_termica.m) |
| Comparación del spline con la interpolación lineal | [exp1_interpolacion.m](articulo/experimentos/exp1_interpolacion.m) |
| Comparación de RK4 y bisección con la solución analítica | [exp2_convergencia_rk4.m](articulo/experimentos/exp2_convergencia_rk4.m) |
| Efecto de la temperatura de entrada en el tiempo de cruce | [exp3_sensibilidad_ashrae.m](articulo/experimentos/exp3_sensibilidad_ashrae.m) |
| Calibración con cinco muestras y evaluación con el resto de RISE | [exp4_rise_demo.m](articulo/experimentos/exp4_rise_demo.m) |
| Comparación de los dos ajustes en el caso completo de RISE | [exp4_rise_completo.m](articulo/experimentos/exp4_rise_completo.m) |
| Contraste con BMCData | [exp4_bmcdata.m](articulo/experimentos/exp4_bmcdata.m) |
