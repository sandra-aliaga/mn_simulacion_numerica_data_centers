from pathlib import Path
from unittest import IsolatedAsyncioTestCase

from httpx import ASGITransport, AsyncClient

from app.main import app

ejemplos = Path(__file__).resolve().parents[1] / "datos" / "ejemplos"


class Simulacion(IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.cliente = AsyncClient(transport=ASGITransport(app=app), base_url="http://prueba")
        self.addAsyncCleanup(self.cliente.aclose)

    async def test_referencia_analitica(self):
        respuesta = await self.cliente.post("/api/simular", json={})
        self.assertEqual(respuesta.status_code, 200, respuesta.text)
        datos = respuesta.json()
        self.assertAlmostEqual(datos["error"]["cruce_analitico_s"], 87.13602035, places=6)
        self.assertLess(abs(datos["cruce"]["tiempo_s"] - 87.13602035), 0.06)
        self.assertLess(datos["error"]["maximo_analitico_c"], 0.00006)
        self.assertEqual(datos["detalle"]["spline"]["tramos_totales"], 1)
        self.assertEqual(datos["detalle"]["rk4"]["pasos_totales"], 30)
        self.assertEqual(
            len(datos["detalle"]["biseccion"]["iteraciones"]),
            datos["cruce"]["iteraciones"],
        )
        self.assertGreaterEqual(len(datos["detalle"]["consola"]), 5)

    async def test_rise_medio_y_comparacion(self):
        parametros = {"resistencia_kw": 0.5162048698572628, "paso_s": 10, "umbral_c": 79}
        respuesta = await self.cliente.post(
            "/api/simular", json={"origen": "rise_aire", "parametros": parametros}
        )
        self.assertEqual(respuesta.status_code, 200, respuesta.text)
        datos = respuesta.json()
        self.assertEqual(datos["muestras"], 19)
        self.assertEqual(datos["parametros"]["inicial_c"], 86)
        self.assertEqual(datos["cruce_medido"], {"desde_s": 1800, "hasta_s": 2100})
        self.assertAlmostEqual(datos["error"]["rmse_c"], 2.060846, places=5)
        self.assertAlmostEqual(datos["cruce"]["tiempo_s"], 2205.8984375)

    async def test_subida_y_ausencia_de_cruce(self):
        csv = (ejemplos / "sintetico.csv").read_text(encoding="utf-8")
        respuesta = await self.cliente.post(
            "/api/simular",
            json={
                "origen": "archivo",
                "parametros": {"inicial_c": 43, "umbral_c": 200},
                "contenido_csv": csv,
            },
        )
        self.assertEqual(respuesta.status_code, 200, respuesta.text)
        datos = respuesta.json()
        self.assertEqual(datos["cruce"]["estado"], "sin_cruce")
        self.assertEqual(datos["detalle"]["biseccion"]["iteraciones"], [])
        self.assertIsNone(datos["detalle"]["biseccion"]["inicio_s"])

    async def test_bmc_con_potencia_del_servidor(self):
        respuesta = await self.cliente.post(
            "/api/simular",
            json={"origen": "bmc_estres", "parametros": {"resistencia_kw": 0.025, "paso_s": 5}},
        )
        self.assertEqual(respuesta.status_code, 200, respuesta.text)
        datos = respuesta.json()
        self.assertEqual(datos["muestras"], 55)
        self.assertIn("Servidor completo", datos["tipo_potencia"])

    async def test_traza_de_umbral_en_nodo_inicial(self):
        respuesta = await self.cliente.post("/api/simular", json={"parametros": {"umbral_c": 42}})
        self.assertEqual(respuesta.status_code, 200, respuesta.text)
        datos = respuesta.json()
        self.assertEqual(datos["cruce"]["tiempo_s"], 0)
        self.assertEqual(datos["cruce"]["iteraciones"], 0)
        self.assertEqual(datos["detalle"]["biseccion"]["inicio_s"], 0)
        self.assertEqual(datos["detalle"]["biseccion"]["fin_s"], 0)
        self.assertIn("alcanzado en un nodo", "\n".join(datos["detalle"]["consola"]))

    async def test_valida_archivo_y_parametros(self):
        casos = (
            {"parametros": {"paso_s": 0}},
            {"origen": "archivo", "contenido_csv": "columna\n99\n"},
            {
                "origen": "archivo",
                "contenido_csv": "tiempo_s,potencia_w,aire_c\n0,2,25\n0,4,25\n",
            },
            {"parametros": {"paso_s": 0.001}},
            {"parametros": {"resistencia_kw": 0.01, "capacidad_jk": 1}},
        )
        for solicitud in casos:
            with self.subTest(solicitud=solicitud):
                respuesta = await self.cliente.post("/api/simular", json=solicitud)
                self.assertEqual(respuesta.status_code, 422)
