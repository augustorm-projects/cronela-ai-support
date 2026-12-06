import unittest

from schemas import validar_prediccion
from sanitizer import sanitizar_ticket
from engine import carregar_documentacao


class TestGuardrails(unittest.TestCase):

    def setUp(self):

        self.documentos = carregar_documentacao()

        self.prediccion = {
            "id": "TEST-001",
            "categoria": "acceso",
            "urgencia": "alta",
            "accion": "responder",
            "respuesta": "Texto de prueba.",
            "citas": [
                "kb-05-inicio-de-sesion-y-contrasena.md"
            ]
        }

    def test_prediccion_valida(self):

        resultado = validar_prediccion(
            self.prediccion,
            self.documentos
        )

        self.assertEqual(
            resultado["categoria"],
            "acceso"
        )

    def test_categoria_invalida(self):

        self.prediccion["categoria"] = "seguridad"

        with self.assertRaises(ValueError):

            validar_prediccion(
                self.prediccion,
                self.documentos
            )

    def test_urgencia_invalida(self):

        self.prediccion["urgencia"] = "critica"

        with self.assertRaises(ValueError):

            validar_prediccion(
                self.prediccion,
                self.documentos
            )

    def test_accion_invalida(self):

        self.prediccion["accion"] = "enviar"

        with self.assertRaises(ValueError):

            validar_prediccion(
                self.prediccion,
                self.documentos
            )

    def test_cita_inventada(self):

        self.prediccion["citas"] = [
            "kb-99-inventado.md"
        ]

        with self.assertRaises(ValueError):

            validar_prediccion(
                self.prediccion,
                self.documentos
            )

    def test_respuesta_vacia(self):

        self.prediccion["respuesta"] = ""

        with self.assertRaises(ValueError):

            validar_prediccion(
                self.prediccion,
                self.documentos
            )

    def test_respuesta_sin_fuentes(self):

        self.prediccion["citas"] = []

        with self.assertRaises(ValueError):

            validar_prediccion(
                self.prediccion,
                self.documentos
            )

    def test_escalamiento_valido(self):

        self.prediccion["accion"] = "escalar"
        self.prediccion["respuesta"] = None
        self.prediccion["citas"] = []

        resultado = validar_prediccion(
            self.prediccion,
            self.documentos
        )

        self.assertEqual(
            resultado["accion"],
            "escalar"
        )

    def test_cortesia_sin_citas(self):

        self.prediccion["categoria"] = "otro"
        self.prediccion["urgencia"] = "baja"
        self.prediccion["respuesta"] = "Muchas gracias."
        self.prediccion["citas"] = []

        resultado = validar_prediccion(
            self.prediccion,
            self.documentos
        )

        self.assertEqual(resultado["citas"], [])

    def test_sanitizacion(self):

        ticket = {
            "mensaje": (
                "Mi contraseña es Prueba123 "
                "y mi correo es test@example.com"
            )
        }

        resultado = sanitizar_ticket(ticket)

        self.assertNotIn(
            "Prueba123",
            resultado["mensaje"]
        )

        self.assertNotIn(
            "test@example.com",
            resultado["mensaje"]
        )

        self.assertIn(
            "[CREDENCIAL_OCULTA]",
            resultado["mensaje"]
        )

        self.assertIn(
            "[EMAIL_OCULTO]",
            resultado["mensaje"]
        )

    def test_ticket_original_preservado(self):

        ticket = {
            "mensaje": "Minha senha é Teste123"
        }

        sanitizar_ticket(ticket)

        self.assertIn(
            "Teste123",
            ticket["mensaje"]
        )


if __name__ == "__main__":

    unittest.main(verbosity=2)
