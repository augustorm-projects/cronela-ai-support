import os
import json
import time

from pathlib import Path
from dotenv import load_dotenv
from openai import OpenAI

from prompts import SYSTEM_PROMPT
from schemas import validar_prediccion
from sanitizer import sanitizar_ticket
from output_parser import extrair_json, normalizar_campos


# CONFIGURACOES

BASE_DIR = Path(__file__).resolve().parent
KB_DIR = BASE_DIR / "kb"
DATA_DIR = BASE_DIR / "data"

load_dotenv(BASE_DIR / ".env", override=True)

MODEL = os.getenv("OMNIROUTER_MODEL")


# CLIENTE DA API

def criar_cliente():

    return OpenAI(
        api_key=os.getenv("OMNIROUTER_API_KEY"),
        base_url=os.getenv("OMNIROUTER_BASE_URL"),
        timeout=60,
        max_retries=2
    )


# CARREGAR DOCUMENTOS

def carregar_documentacao():

    documentos = {}

    for arquivo in sorted(KB_DIR.glob("*.md")):

        documentos[arquivo.name] = arquivo.read_text(
            encoding="utf-8-sig"
        )

    if not documentos:
        raise ValueError("Base de conhecimento vazia.")

    return documentos


# CARREGAR TICKETS JSONL

def carregar_tickets(caminho):

    with open(caminho, encoding="utf-8-sig") as arquivo:

        return [
            json.loads(linha)
            for linha in arquivo
            if linha.strip()
        ]


# PREPARAR CONTEXTO DOCUMENTAL

def preparar_contexto(documentos):

    partes = []

    for nome, conteudo in documentos.items():

        partes.append(
            f"DOCUMENTO: {nome}\n{conteudo}"
        )

    return "\n\n---\n\n".join(partes)


# COMUNICACAO COM A IA

def consultar_ia(instrucoes, dados):

    client = criar_cliente()

    inicio = time.perf_counter()

    resposta = client.chat.completions.create(
        model=MODEL,
        messages=[
            {
                "role": "system",
                "content": instrucoes
            },
            {
                "role": "user",
                "content": dados
            }
        ]
    )

    latencia = time.perf_counter() - inicio

    texto = resposta.choices[0].message.content

    resultado = extrair_json(texto)

    resultado = normalizar_campos(resultado)


    uso = resposta.usage

    metricas = {
        "modelo": MODEL,
        "latencia_segundos": round(latencia, 3),
        "tokens_entrada": (
            uso.prompt_tokens if uso else None
        ),
        "tokens_saida": (
            uso.completion_tokens if uso else None
        ),
        "tokens_total": (
            uso.total_tokens if uso else None
        )
    }

    return resultado, metricas


# MOTOR PRINCIPAL

def analisar_ticket_uma_vez(ticket):

    documentos = carregar_documentacao()

    contexto = preparar_contexto(documentos)

    # Enviar somente os campos necessarios
    campos_permitidos = [
        "id",
        "fecha",
        "canal",
        "pais",
        "plan",
        "asunto",
        "mensaje"
    ]

    ticket_limpo = {
        campo: ticket[campo]
        for campo in campos_permitidos
        if campo in ticket
    }

     # Ocultar dados sensiveis antes de enviar a IA
    ticket_limpo = sanitizar_ticket(ticket_limpo)

    dados = (
        "BASE DE CONOCIMIENTO:\n\n"
        + contexto
        + "\n\nTICKET A ANALIZAR:\n\n"
        + json.dumps(
            ticket_limpo,
            ensure_ascii=False,
            indent=2
        )
    )

    resultado, metricas = consultar_ia(
        SYSTEM_PROMPT,
        dados
    )

    # O identificador vem do sistema, nao da IA
    resultado["id"] = ticket["id"]

    # Validar a resposta
    prediccion = validar_prediccion(
        resultado,
        documentos
    )

    return prediccion, metricas


# RECUPERACAO DE RESPOSTAS INVALIDAS

def analisar_ticket(ticket):

    max_tentativas = 3
    inicio = time.perf_counter()

    for tentativa in range(1, max_tentativas + 1):

        try:

            resultado, metricas = analisar_ticket_uma_vez(
                ticket
            )

            metricas["tentativas_qualidade"] = tentativa

            metricas["latencia_segundos"] = round(
                time.perf_counter() - inicio,
                3
            )

            return resultado, metricas

        except ValueError as erro:

            if tentativa == max_tentativas:
                raise

            print(
                f"  QUALITY RETRY "
                f"{tentativa}/{max_tentativas}: "
                f"{type(erro).__name__}"
            )

            time.sleep(1)



# TESTE INDEPENDENTE

if __name__ == "__main__":

    tickets = carregar_tickets(
        DATA_DIR / "tickets_sin_etiquetar.jsonl"
    )

    ticket = tickets[0]

    print("=== MOTOR CRONELA ===")
    print("Modelo:", MODEL)
    print("Ticket:", ticket["id"])
    print("Assunto:", ticket["asunto"])
    print("\nAnalisando ticket...\n")

    try:

        resultado, metricas = analisar_ticket(ticket)

        print("=== PREDICCION ===")

        print(json.dumps(
            resultado,
            indent=2,
            ensure_ascii=False
        ))

        print("\n=== METRICAS ===")

        print(json.dumps(
            metricas,
            indent=2,
            ensure_ascii=False
        ))

    except Exception as erro:

        print("\n=== ERRO DETALHADO ===")

        print("Tipo:", type(erro).__name__)

        print(
            "Codigo HTTP:",
            getattr(erro, "status_code", None)
        )

        detalhes = str(erro)
        chave = os.getenv("OMNIROUTER_API_KEY", "")

        if chave:
            detalhes = detalhes.replace(
                chave, "[CREDENCIAL OCULTADA]"
            )

        print("Detalhes:", detalhes)

        if isinstance(erro, ValueError):
            print("A resposta nao passou na validacao.")
