# Simulación numérica de la respuesta térmica de un servidor refrigerado por aire ante cambios de carga

**Universidad Nacional de San Agustín de Arequipa**

Facultad de Ingeniería de Producción y Servicios · Escuela Profesional de Ingeniería de Sistemas

| Datos del proyecto | |
| --- | --- |
| Estudiante | Sandra Gabriela Aliaga Chaiña |
| Asignatura | Métodos Numéricos |
| Docente | Jesús Heraclio Zúñiga Cueva |
| Modalidad | Trabajo final individual, versión C |

## Objetivo y alcance

El proyecto estima cómo cambia la temperatura de una CPU refrigerada por aire ante variaciones de carga y cuándo alcanza un umbral térmico. Un spline cúbico natural reconstruye la potencia y la temperatura del aire de entrada a partir de observaciones discretas. Runge-Kutta de cuarto orden (RK4) integra el balance de energía de un nodo y la bisección localiza el primer cruce detectable. Los tres métodos se implementaron en GNU Octave y se pueden ejecutar desde la interfaz web.

## Diseño experimental y datos

| Evaluación | Evidencia |
| --- | --- |
| Reconstrucción de entradas | Se retiraron muestras del [tramo de demostración de RISE](backend/datos/ejemplos/rise_demo.csv) y del [registro completo](backend/datos/ejemplos/rise_caso_1.csv) para comparar el spline con la interpolación lineal. |
| Exactitud numérica | Una solución analítica con entradas constantes sirve para comprobar la convergencia de RK4 y el error en el tiempo de cruce calculado por bisección. |
| Sensibilidad | Se varió la temperatura del aire de entrada entre 18 y 27 °C para medir su efecto en el tiempo hasta el umbral del caso de prueba. |
| Contraste con mediciones | RISE es el caso principal. Se ajustó la resistencia térmica con cinco muestras del tramo de demostración y se evaluó con las catorce siguientes. [BMCData](backend/datos/ejemplos/bmc_estres.csv) aporta un ensayo complementario en el que la potencia corresponde al servidor completo. |

La [documentación de datos](backend/datos/README.md) describe las fuentes, las transformaciones y los casos sintéticos de prueba.

## Entregables

1. [Perfil del proyecto](primer_entregable/1_perfil_de_proyecto.docx.pdf).
2. Plataforma web en el repositorio, versión `v0.9-beta`, e [informe de control de calidad en DOCX](segundo_entregable/Reporte_QA.docx). El [registro de la beta](segundo_entregable/Reporte_QA.md) se puede consultar directamente en GitHub.
3. [Artículo en formato IEEE](articulo/articulo.pdf), con [fuente LaTeX](articulo/articulo.tex) y [bibliografía BibTeX](articulo/referencias.bib), y [diapositivas de sustentación](presentacion/presentacion.pdf).

## Organización del repositorio

| Carpeta | Contenido |
| --- | --- |
| [frontend](frontend/) | Interfaz en Astro, TypeScript y Tailwind CSS. |
| [backend/app](backend/app/) | API en FastAPI para validar la entrada y ejecutar Octave. |
| [backend/octave](backend/octave/) | Implementación y pruebas de los métodos numéricos. |
| [backend/datos](backend/datos/) | Fuentes, CSV de demostración y preparación de datos. |
| [articulo](articulo/) | Fuentes del artículo, experimentos reproducibles y figuras. |

### Flujo de una simulación

```mermaid
flowchart TD
    entrada["Caso precargado o archivo CSV"] --> interfaz["Interfaz web · Astro y TypeScript"]
    interfaz -->|Solicitud y parámetros| api["FastAPI · POST /api/simular"]
    api -->|Serie validada y parámetros térmicos| calculo

    subgraph calculo["Núcleo numérico · GNU Octave"]
        direction LR
        spline["Spline cúbico natural"] -->|Potencia y aire interpolados| rk4["Runge-Kutta de cuarto orden"]
        rk4 -->|Trayectoria de temperatura| biseccion["Bisección del primer cruce detectable"]
    end

    calculo -->|Trayectoria, cruce y trazas| respuesta["Respuesta JSON de FastAPI"]
    respuesta --> salida["Gráfica interactiva y exportación en CSV o PNG"]
```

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

## Reproducción del artículo

    make experimentos
    make pdf

`make experimentos` ejecuta [experimentos.m](articulo/experimentos.m) en GNU Octave y genera las gráficas numéricas con Python y Matplotlib. La compilación del PDF usa XeLaTeX, BibTeX, Nimbus Roman y FreeSerif.

## Referencia para la sustentación

La [presentación editable en Beamer](presentacion/presentacion.tex) incluye las notas de exposición y el recorrido para mostrar el caso RISE. Se recompila con `make diapositivas` usando `pdflatex`. Las gráficas provienen de los experimentos del artículo.

Las entradas, salidas y complejidad se describen al inicio de cada rutina de [Octave](backend/octave/). Para consultar la ayuda desde la raíz del repositorio:

    octave-cli --quiet --path backend/octave --eval "help respuesta_termica"

| Procedimiento | Archivo |
| --- | --- |
| Construcción y evaluación del spline cúbico natural | [spline_natural.m](backend/octave/spline_natural.m), [evaluar_spline.m](backend/octave/evaluar_spline.m) |
| Cálculo de las cuatro pendientes de Runge-Kutta | [paso_rk4.m](backend/octave/paso_rk4.m) |
| Identificación del intervalo y búsqueda del primer cruce | [malla_tiempo.m](backend/octave/malla_tiempo.m), [cruce_biseccion.m](backend/octave/cruce_biseccion.m) |
| Secuencia de cálculo de los tres métodos | [respuesta_termica.m](backend/octave/respuesta_termica.m) |
| Comparación del spline con la interpolación lineal | [exp1_interpolacion.m](articulo/experimentos/exp1_interpolacion.m) |
| Comparación de RK4 y bisección con la solución analítica | [exp2_convergencia_rk4.m](articulo/experimentos/exp2_convergencia_rk4.m) |
| Efecto de la temperatura de entrada en el tiempo de cruce | [exp3_sensibilidad_ashrae.m](articulo/experimentos/exp3_sensibilidad_ashrae.m) |
| Calibración con cinco muestras y evaluación con el resto de RISE | [exp4_rise_demo.m](articulo/experimentos/exp4_rise_demo.m) |
| Comparación de los dos ajustes en el caso completo de RISE | [exp4_rise_completo.m](articulo/experimentos/exp4_rise_completo.m) |
| Contraste con BMCData | [exp4_bmcdata.m](articulo/experimentos/exp4_bmcdata.m) |
