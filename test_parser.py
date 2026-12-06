import unittest
import json

from output_parser import extrair_json, normalizar_campos


class TestParser(unittest.TestCase):

    def setUp(self):

        self.dados = {
            "categoria": "facturacion",
            "urgencia": "media",
            "accion": "responder"
        }

        self.texto_json = json.dumps(self.dados)

    def test_json_puro(self):

        resultado = extrair_json(
            self.texto_json
        )

        self.assertEqual(resultado, self.dados)

    def test_json_markdown(self):

        texto = (
            "```json\n"
            + self.texto_json
            + "\n```"
        )

        resultado = extrair_json(texto)

        self.assertEqual(resultado, self.dados)

    def test_json_com_explicacao_anterior(self):

        texto = (
            "Analisis del ticket.\n"
            "La politica vigente debe aplicarse.\n\n"
            "```json\n"
            + self.texto_json
            + "\n```"
        )

        resultado = extrair_json(texto)

        self.assertEqual(resultado, self.dados)

    def test_json_com_explicacao_posterior(self):

        texto = (
            "```json\n"
            + self.texto_json
            + "\n```\n"
            "Fin del analisis."
        )

        resultado = extrair_json(texto)

        self.assertEqual(resultado, self.dados)

    def test_json_invalido(self):

        with self.assertRaises(ValueError):

            extrair_json("No hay JSON.")

    def test_resposta_vazia(self):

        with self.assertRaises(ValueError):

            extrair_json("")

    def test_multiplos_objetos(self):

        texto = (
            "```json\n"
            + self.texto_json
            + "\n```\n"
            "```json\n"
            + '{"categoria":"otro"}'
            + "\n```"
        )

        with self.assertRaises(ValueError):

            extrair_json(texto)

    def test_array_em_vez_de_objeto(self):

        with self.assertRaises(ValueError):

            extrair_json('["acceso", "alta"]')


class TestNormalizacao(unittest.TestCase):

    def test_campo_em_portugues(self):

        entrada = {
            "resposta": "Ola, tudo bem?"
        }

        resultado = normalizar_campos(entrada)

        self.assertEqual(
            resultado["respuesta"],
            "Ola, tudo bem?"
        )

        self.assertNotIn("resposta", resultado)

    def test_campo_oficial_preservado(self):

        entrada = {
            "respuesta": "Hola!"
        }

        resultado = normalizar_campos(entrada)

        self.assertEqual(resultado, entrada)

    def test_multiplos_campos_traduzidos(self):

        entrada = {
            "resposta": "Ola!",
            "urgência": "media",
            "ação": "responder",
            "citações": []
        }

        resultado = normalizar_campos(entrada)

        self.assertEqual(
            resultado,
            {
                "respuesta": "Ola!",
                "urgencia": "media",
                "accion": "responder",
                "citas": []
            }
        )

    def test_campos_ambiguos(self):

        entrada = {
            "respuesta": "Texto A",
            "resposta": "Texto B"
        }

        with self.assertRaises(ValueError):

            normalizar_campos(entrada)

    def test_campo_desconhecido_preservado(self):

        entrada = {
            "campo_inventado": "teste"
        }

        resultado = normalizar_campos(entrada)

        self.assertEqual(resultado, entrada)


if __name__ == "__main__":

    unittest.main(verbosity=2)
