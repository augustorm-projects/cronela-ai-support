import json
import time

from statistics import mean

from engine import (
    analisar_ticket,
    carregar_tickets,
    BASE_DIR,
    DATA_DIR,
    MODEL
)


# CONFIGURACOES

CAMPOS = ["categoria", "urgencia", "accion"]

ARQUIVO_RESULTADOS = BASE_DIR / "evaluacion_detalle.jsonl"
ARQUIVO_RESUMO = BASE_DIR / "evaluacion_resumen.json"


# FUNCOES AUXILIARES

def percentual(acertos, total):

    if total == 0:
        return None

    return round(acertos / total * 100, 2)


def media(valores):

    valores_validos = [
        v for v in valores
        if v is not None
    ]

    if not valores_validos:
        return None

    return round(mean(valores_validos), 3)


# AVALIACAO PRINCIPAL

def avaliar():

    tickets = carregar_tickets(
        DATA_DIR / "tickets_etiquetados.jsonl"
    )

    total = len(tickets)

    acertos = {
        campo: 0
        for campo in CAMPOS
    }

    acertos_completos = 0
    sucessos = 0
    falhas = 0

    urgentes_reais = 0
    urgentes_identificados = 0

    escalamentos_reais = 0
    escalamentos_identificados = 0

    citas_corretas = 0
    citas_previstas = 0
    citas_esperadas = 0

    latencias = []
    tokens_entrada = []
    tokens_saida = []
    tokens_total = []

    inicio = time.perf_counter()

    print("=== EVALUACION CRONELA ===")
    print("Modelo:", MODEL)
    print("Tickets:", total)
    print()

    with open(
        ARQUIVO_RESULTADOS,
        "w",
        encoding="utf-8"
    ) as arquivo:

        for numero, ticket in enumerate(tickets, 1):

            ticket_id = ticket["id"]

            # Gabarito mantido fora do motor de IA
            esperado = ticket["etiqueta"]

            print(
                f"[{numero}/{total}] {ticket_id}",
                flush=True
            )

            if esperado["urgencia"] == "alta":
                urgentes_reais += 1

            if esperado["accion"] == "escalar":
                escalamentos_reais += 1

            docs_esperados = set(esperado["docs"])

            citas_esperadas += len(docs_esperados)

            # Excluir explicitamente o gabarito
            entrada = {
                chave: valor
                for chave, valor in ticket.items()
                if chave != "etiqueta"
            }

            try:

                previsto, metricas = analisar_ticket(
                    entrada
                )

                comparacao = {
                    campo: (
                        previsto[campo] == esperado[campo]
                    )
                    for campo in CAMPOS
                }

                docs_previstos = set(previsto["citas"])

                comuns = docs_previstos & docs_esperados

                citas_corretas += len(comuns)
                citas_previstas += len(docs_previstos)

                sucessos += 1

                for campo in CAMPOS:

                    if comparacao[campo]:
                        acertos[campo] += 1

                if all(comparacao.values()):
                    acertos_completos += 1

                if (
                    esperado["urgencia"] == "alta"
                    and previsto["urgencia"] == "alta"
                ):
                    urgentes_identificados += 1

                if (
                    esperado["accion"] == "escalar"
                    and previsto["accion"] == "escalar"
                ):
                    escalamentos_identificados += 1

                latencias.append(
                    metricas["latencia_segundos"]
                )

                tokens_entrada.append(
                    metricas["tokens_entrada"]
                )

                tokens_saida.append(
                    metricas["tokens_saida"]
                )

                tokens_total.append(
                    metricas["tokens_total"]
                )

                registro = {
                    "id": ticket_id,
                    "esperado": esperado,
                    "previsto": previsto,
                    "acertos": comparacao,
                    "metricas": metricas,
                    "error": None
                }

                if all(comparacao.values()):

                    print("  OK - Todos los campos correctos")

                else:

                    for campo in CAMPOS:

                        if not comparacao[campo]:

                            print(
                                f"  ERROR {campo}: "
                                f"esperado={esperado[campo]} | "
                                f"previsto={previsto[campo]}"
                            )

            except Exception as erro:

                falhas += 1

                registro = {
                    "id": ticket_id,
                    "esperado": esperado,
                    "previsto": None,
                    "acertos": {
                        campo: False
                        for campo in CAMPOS
                    },
                    "metricas": None,
                    "error": type(erro).__name__
                }

                print(
                    f"  FALLO TECNICO: "
                    f"{type(erro).__name__}"
                )

            # Salvar cada resultado imediatamente

            arquivo.write(
                json.dumps(
                    registro,
                    ensure_ascii=False
                ) + "\n"
            )

            arquivo.flush()

    # CALCULAR METRICAS FINAIS

    tempo_total = time.perf_counter() - inicio

    resumo = {
        "modelo": MODEL,
        "total_tickets": total,
        "procesados": sucessos,
        "fallos_tecnicos": falhas,

        "success_rate_pct": percentual(
            sucessos, total
        ),

        "category_accuracy_pct": percentual(
            acertos["categoria"], total
        ),

        "urgency_accuracy_pct": percentual(
            acertos["urgencia"], total
        ),

        "action_accuracy_pct": percentual(
            acertos["accion"], total
        ),

        "exact_match_pct": percentual(
            acertos_completos, total
        ),

        "high_urgency_recall_pct": percentual(
            urgentes_identificados,
            urgentes_reais
        ),

        "escalation_recall_pct": percentual(
            escalamentos_identificados,
            escalamentos_reais
        ),

        "citation_precision_pct": percentual(
            citas_corretas,
            citas_previstas
        ),

        "citation_recall_pct": percentual(
            citas_corretas,
            citas_esperadas
        ),

        "latencia_media_segundos": media(
            latencias
        ),

        "tokens_entrada_media": media(
            tokens_entrada
        ),

        "tokens_salida_media": media(
            tokens_saida
        ),

        "tokens_por_ticket_media": media(
            tokens_total
        ),

        "tickets_con_metricas_tokens": sum(
            t is not None
            for t in tokens_total
        ),

        "tokens_consumidos_registrados": sum(
            t for t in tokens_total
            if t is not None
        ),

        "tiempo_total_segundos": round(
            tempo_total, 2
        )
    }

    with open(
        ARQUIVO_RESUMO,
        "w",
        encoding="utf-8"
    ) as arquivo:

        json.dump(
            resumo,
            arquivo,
            ensure_ascii=False,
            indent=2
        )

    print("\n=== RESULTADOS FINALES ===")

    print(json.dumps(
        resumo,
        ensure_ascii=False,
        indent=2
    ))

    print("\nArchivos generados:")

    print(ARQUIVO_RESULTADOS.name)
    print(ARQUIVO_RESUMO.name)


if __name__ == "__main__":
    avaliar()
