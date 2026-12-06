from engine import (
    carregar_tickets,
    carregar_documentacao,
    BASE_DIR,
    DATA_DIR
)

from schemas import validar_prediccion


def validar_entrega():

    print("=== VALIDACION DE ENTREGA ===\n")

    tickets = carregar_tickets(
        DATA_DIR / "tickets_sin_etiquetar.jsonl"
    )

    predicciones = carregar_tickets(
        BASE_DIR / "predicciones.jsonl"
    )

    documentos = carregar_documentacao()

    ids_esperados = {
        ticket["id"]
        for ticket in tickets
    }

    ids_previstos = [
        prediccion["id"]
        for prediccion in predicciones
    ]

    campos_obrigatorios = {
        "id",
        "categoria",
        "urgencia",
        "accion",
        "respuesta",
        "citas"
    }

    if len(predicciones) != 40:
        raise ValueError(
            "Cantidad incorrecta de predicciones."
        )

    print("Cantidad de predicciones: OK")

    if len(set(ids_previstos)) != 40:
        raise ValueError(
            "Existen identificadores duplicados."
        )

    print("Identificadores unicos: OK")

    if set(ids_previstos) != ids_esperados:
        raise ValueError(
            "Los identificadores no coinciden."
        )

    print("Cobertura de tickets: OK")

    for prediccion in predicciones:

        if set(prediccion) != campos_obrigatorios:

            raise ValueError(
                f"Campos incorrectos: "
                f"{prediccion['id']}"
            )

        validar_prediccion(
            prediccion,
            documentos
        )

    print("Estructura JSON: OK")
    print("Categorias permitidas: OK")
    print("Urgencias permitidas: OK")
    print("Acciones permitidas: OK")
    print("Documentos citados: OK")

    print("\nENTREGA VALIDADA CON EXITO.")
    print("40 de 40 predicciones validas.")


if __name__ == "__main__":
    validar_entrega()