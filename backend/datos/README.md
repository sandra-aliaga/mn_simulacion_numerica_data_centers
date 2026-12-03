# Datos de demostración

- **RISE** es el conjunto principal medido. El ZIP original de Zenodo se verificó con el MD5 publicado. [Procedencia, transformaciones y parámetros](RISE.md).
- **BMCData** es un ensayo medido alternativo. Las 55 filas del tramo de demostración corresponden al intervalo inicial de 593 s de [BMCData](https://github.com/arealuser/bmcdata/blob/master/data/202307311829.csv). La columna de potencia suma las dos fuentes del servidor y sirve como aproximación para la CPU1. El ajuste térmico basado en esa columna se interpreta con esa limitación. El directorio del original incluye la [licencia MIT](originales/bmcdata/LICENSE) de sus autores. [Artículo](https://doi.org/10.1109/TC.2025.3603698).
- **Cambios de carga sintéticos** prueba la importación y el flujo numérico con entradas variables. Carece de una columna de temperatura medida.

Desde la raíz se pueden regenerar los CSV derivados.

    python backend/datos/preparar_rise.py backend/datos/originales/HEATWISE_OCP_zenodo_package.zip backend/datos/ejemplos/rise_caso_1.csv
    python backend/datos/preparar_rise.py backend/datos/originales/HEATWISE_OCP_zenodo_package.zip backend/datos/ejemplos/rise_demo.csv --demo
    python backend/datos/preparar_bmc.py backend/datos/originales/bmcdata/202307311829.csv backend/datos/ejemplos/bmc_estres.csv
