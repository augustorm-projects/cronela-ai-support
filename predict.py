import json
import time
import argparse

from engine import (
    analisar_ticket,
    carregar_tickets,
    carregar_documentacao,
    BASE_DIR,
    DATA_DIR,
    MODEL
)

from schemas import validar_prediccion


# CONFIGURACOES

ARQUIVO_SAIDA = BASE_DIR / "predicciones.jsonl"
ARQUIVO_PROGRESO = BASE_DIR / "predicciones_progreso.jsonl"
ARQUIVO_ERROS = BASE_DIR / "predicciones_errores.jsonl"
ARQUIVO_METRICAS = BASE_DIR / "predicciones_metricas.json"


# SALVAR UMA LINHA JSONL

def salvar_linha(caminho, registro):

    with open(caminho, "a", encoding="utf-8") as arquivo:

        arquivo.write(
            json.dumps(
                registro,
                ensure_ascii=False
            ) + "\n"
        )

        arquivo.flush()


# RECUPERAR PROGRESSO ANTERIOR

def carregar_progresso(documentos, ids_validos):

    progresso = {}

    if not ARQUIVO_PROGRESO.exists():
        return progresso

    registros = carregar_tickets(ARQUIVO_PROGRESO)

    for registro in registros:

        if registro["modelo"] != MODEL:
            raise ValueError(
                "El modelo cambió. "
                "Ejecutá predict.py --reset."
            )

        prediccion = validar_prediccion(
            registro["prediccion"],
            documentos
        )

        ticket_id = prediccion["id"]

        if ticket_id not in ids_validos:
            raise ValueError(
                "ID desconocido en el progreso."
            )

        progresso[ticket_id] = registro

    return progresso


# GERAR PREVISOES

def gerar_previsoes(reset=False):

    if reset:

        for arquivo in [
            ARQUIVO_SAIDA,
            ARQUIVO_PROGRESO,
            ARQUIVO_ERROS,
            ARQUIVO_METRICAS
        ]:

            arquivo.unlink(missing_ok=True)

    tickets = carregar_tickets(
        DATA_DIR / "tickets_sin_etiquetar.jsonl"
    )

    documentos = carregar_documentacao()

    ids_validos = {
        ticket["id"]
        for ticket in tickets
    }

    total = len(tickets)

    if total != 40 or len(ids_validos) != 40:
        raise ValueError(
            "Se esperaban 40 tickets únicos."
        )

    progresso = carregar_progresso(
        documentos,
        ids_validos
    )

    inicio = time.perf_counter()

    reutilizados = len(progresso)

    print("=== PREDICCIONES CRONELA ===")
    print("Modelo:", MODEL)
    print("Tickets:", total)
    print("Resultados recuperados:", reutilizados)
    print()

    for numero, ticket in enumerate(tickets, 1):

        ticket_id = ticket["id"]

        print(
            f"[{numero}/{total}] {ticket_id}",
            flush=True
        )

        if ticket_id in progresso:

            print("  RECUPERADO - Sin llamada a IA")

            continue

        try:

            prediccion, metricas = analisar_ticket(
                ticket
            )

            registro = {
                "modelo": MODEL,
                "prediccion": prediccion,
                "metricas": metricas
            }

            salvar_linha(
                ARQUIVO_PROGRESO,
                registro
            )

            progresso[ticket_id] = registro

            print(
                f"  OK | "
                f"{prediccion['categoria']} | "
                f"{prediccion['urgencia']} | "
                f"{prediccion['accion']}"
            )

        except Exception as erro:

            registro_erro = {
                "id": ticket_id,
                "tipo": type(erro).__name__,
                "status_http": getattr(
                    erro,
                    "status_code",
                    None
                )
            }

            salvar_linha(
                ARQUIVO_ERROS,
                registro_erro
            )

            print(
                f"  ERROR: {type(erro).__name__}"
            )

            print(
                "  Progreso guardado."
            )

            print(
                "  Ejecutá python predict.py "
                "para continuar."
            )

            # Interromper sem inventar previsoes

            break

    # GERAR ARQUIVO FINAL SOMENTE SE COMPLETO

    faltantes = [
        ticket["id"]
        for ticket in tickets
        if ticket["id"] not in progresso
    ]

    print("\n=== RESUMEN ===")
    print("Completados:", len(progresso))
    print("Pendientes:", len(faltantes))

    if faltantes:

        print("IDs pendientes:", faltantes)

        print(
            "El archivo final todavía "
            "no fue generado."
        )

        return False

    # Preservar a ordem dos tickets originais

    temporario = ARQUIVO_SAIDA.with_suffix(
        ".tmp"
    )

    with open(
        temporario,
        "w",
        encoding="utf-8"
    ) as arquivo:

        for ticket in tickets:

            registro = progresso[ticket["id"]]

            prediccion = registro["prediccion"]

            arquivo.write(
                json.dumps(
                    prediccion,
                    ensure_ascii=False
                ) + "\n"
            )

    temporario.replace(ARQUIVO_SAIDA)

    # CONSOLIDAR METRICAS

    metricas = [
        registro["metricas"]
        for registro in progresso.values()
    ]

    latencias = [
        m["latencia_segundos"]
        for m in metricas
        if m["latencia_segundos"] is not None
    ]

    tokens = [
        m["tokens_total"]
        for m in metricas
        if m["tokens_total"] is not None
    ]

    resumo = {
        "modelo": MODEL,
        "total_tickets": total,
        "predicciones_generadas": len(progresso),

        "latencia_media_segundos": (
            round(
                sum(latencias) / len(latencias),
                3
            )
            if latencias else None
        ),

        "tokens_total_registrados": sum(tokens),

        "tokens_por_ticket_media": (
            round(
                sum(tokens) / len(tokens),
                2
            )
            if tokens else None
        ),

        "tickets_con_metricas_tokens": len(tokens),

        "reutilizados_ultima_ejecucion": reutilizados,

        "duracion_ultima_ejecucion_segundos": round(
            time.perf_counter() - inicio,
            2
        )
    }

    with open(
        ARQUIVO_METRICAS,
        "w",
        encoding="utf-8"
    ) as arquivo:

        json.dump(
            resumo,
            arquivo,
            ensure_ascii=False,
            indent=2
        )

    print("\n=== METRICAS ===")

    print(
        json.dumps(
            resumo,
            ensure_ascii=False,
            indent=2
        )
    )

    print("\nArchivo final generado:")

    print(ARQUIVO_SAIDA.name)

    return True


# EXECUCAO

if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--reset",
        action="store_true",
        help="Regenerar todas las predicciones."
    )

    args = parser.parse_args()

    sucesso = gerar_previsoes(
        reset=args.reset
    )

    if not sucesso:
        raise SystemExit(1)
