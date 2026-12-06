import json
import re


def extrair_json(texto):

    if not isinstance(texto, str) or not texto.strip():

        raise ValueError("Resposta vazia da IA.")

    texto = texto.strip()

    # ESTRATEGIA 1:
    # Tentar interpretar JSON puro

    try:

        resultado = json.loads(texto)

        if isinstance(resultado, dict):

            return resultado

    except json.JSONDecodeError:

        pass

    # ESTRATEGIA 2:
    # Localizar JSON dentro de blocos Markdown

    blocos = re.findall(
        r"```(?:json)?\s*(.*?)```",
        texto,
        flags=re.DOTALL | re.IGNORECASE
    )

    candidatos = []

    for bloco in blocos:

        try:

            resultado = json.loads(bloco.strip())

            if isinstance(resultado, dict):

                candidatos.append(resultado)

        except json.JSONDecodeError:

            continue

    if len(candidatos) == 1:

        return candidatos[0]

    if len(candidatos) > 1:

        raise ValueError(
            "Resposta ambigua: varios objetos JSON."
        )

    # Nenhum JSON valido encontrado

    raise ValueError(
        "Nao foi encontrado um objeto JSON valido."
    )

# NORMALIZAR NOMES DOS CAMPOS

def normalizar_campos(resultado):

    resultado = resultado.copy()

    aliases = {
        "resposta": "respuesta",
        "urgencia": "urgencia",
        "urgência": "urgencia",
        "ação": "accion",
        "acao": "accion",
        "acción": "accion",
        "categoría": "categoria",
        "citações": "citas",
        "citacoes": "citas"
    }

    for alternativo, oficial in aliases.items():

        if alternativo == oficial:
            continue

        if alternativo in resultado:

            if oficial in resultado:

                raise ValueError(
                    f"Campos ambiguos: {oficial}"
                )

            resultado[oficial] = resultado.pop(
                alternativo
            )

    return resultado
