from typing import Literal

from pydantic import BaseModel, ConfigDict


class Prediccion(BaseModel):

    model_config = ConfigDict(extra="forbid")

    id: str

    categoria: Literal[
        "facturacion",
        "acceso",
        "plan",
        "incidencia",
        "uso",
        "otro"
    ]

    urgencia: Literal[
        "alta",
        "media",
        "baja"
    ]

    accion: Literal[
        "responder",
        "escalar"
    ]

    respuesta: str | None

    citas: list[str]


def validar_prediccion(resultado, documentos):

    prediccion = Prediccion.model_validate(resultado)

    # Verificar se os documentos citados existem
    for cita in prediccion.citas:

        if cita not in documentos:
            raise ValueError(
                f"Documento inexistente: {cita}"
            )

    # Uma resposta precisa conter texto e fontes
    if prediccion.accion == "responder":

        if not prediccion.respuesta:
            raise ValueError(
                "Resposta obrigatoria ausente."
            )

        if not prediccion.respuesta.strip():
            raise ValueError(
                "Resposta vazia."
            )

        if not prediccion.citas and prediccion.categoria != "otro":
            raise ValueError(
                "Resposta sem fundamentacao documental."
            )

    return prediccion.model_dump()
