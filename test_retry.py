import unittest
import json

from unittest.mock import patch

from engine import analisar_ticket


class TestRetry(unittest.TestCase):

    @patch("engine.time.sleep")
    @patch("engine.analisar_ticket_uma_vez")
    def test_recuperacao_json_invalido(
        self, chamada, pausa
    ):

        chamada.side_effect = [
            json.JSONDecodeError(
                "JSON invalido", "", 0
            ),
            (
                {"categoria": "acceso"},
                {"latencia_segundos": 1.0}
            )
        ]

        resultado, metricas = analisar_ticket(
            {"id": "TEST-001"}
        )

        self.assertEqual(
            resultado["categoria"],
            "acceso"
        )

        self.assertEqual(
            chamada.call_count, 2
        )

        self.assertEqual(
            metricas["tentativas_qualidade"], 2
        )

    @patch("engine.time.sleep")
    @patch("engine.analisar_ticket_uma_vez")
    def test_limite_de_tentativas(
        self, chamada, pausa
    ):

        chamada.side_effect = ValueError(
            "Resposta invalida"
        )

        with self.assertRaises(ValueError):

            analisar_ticket(
                {"id": "TEST-002"}
            )

        self.assertEqual(
            chamada.call_count, 3
        )

    @patch("engine.analisar_ticket_uma_vez")
    def test_sucesso_primeira_tentativa(
        self, chamada
    ):

        chamada.return_value = (
            {"categoria": "uso"},
            {"latencia_segundos": 1.0}
        )

        resultado, metricas = analisar_ticket(
            {"id": "TEST-003"}
        )

        self.assertEqual(
            chamada.call_count, 1
        )

        self.assertEqual(
            metricas["tentativas_qualidade"], 1
        )


if __name__ == "__main__":
    unittest.main(verbosity=2)
