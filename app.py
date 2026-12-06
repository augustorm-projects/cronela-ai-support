import json
from pathlib import Path

import streamlit as st

from engine import (
    analisar_ticket,
    carregar_tickets,
    carregar_documentacao
)


# CONFIGURACAO DA PAGINA

st.set_page_config(
    page_title="Cronela | Soporte IA",
    page_icon="🎧",
    layout="wide"
)

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"


# CARREGAMENTO DOS DADOS

tickets = carregar_tickets(
    DATA_DIR / "tickets_sin_etiquetar.jsonl"
)

tickets_etiquetados = carregar_tickets(
    DATA_DIR / "tickets_etiquetados.jsonl"
)

documentos = carregar_documentacao()


# MEMORIA DA SESSAO

if "resultados" not in st.session_state:
    st.session_state.resultados = {}


# CABECALHO

st.title("🎧 Cronela | Soporte Inteligente")

st.caption(
    "Asistente de atención al cliente "
    "con inteligencia artificial"
)

st.divider()


# INDICADORES

col1, col2, col3, col4 = st.columns(4)

procesados = len(st.session_state.resultados)

col1.metric("Tickets totales", len(tickets))
col2.metric("Analizados", procesados)
col3.metric("Pendientes", len(tickets) - procesados)
col4.metric("Documentos internos", len(documentos))

st.divider()


# MENU LATERAL

st.sidebar.header("Bandeja de soporte")

busqueda = st.sidebar.text_input(
    "Buscar ticket",
    placeholder="ID, asunto o mensaje"
)

tickets_filtrados = [
    t for t in tickets
    if busqueda.lower() in (
        t["id"] + " " +
        t["asunto"] + " " +
        t["mensaje"]
    ).lower()
]

if not tickets_filtrados:
    st.warning("No se encontraron tickets.")
    st.stop()

ticket = st.sidebar.selectbox(
    "Seleccionar ticket",
    tickets_filtrados,
    format_func=lambda t: (
        f"{t['id']} — {t['asunto']}"
    )
)

ticket_id = ticket["id"]


# INFORMACOES DO TICKET

st.subheader(ticket["asunto"])

col1, col2, col3, col4 = st.columns(4)

col1.write(f"**Ticket:** {ticket_id}")
col2.write(f"**País:** {ticket['pais']}")
col3.write(f"**Canal:** {ticket['canal']}")
col4.write(f"**Plan:** {ticket['plan']}")

st.markdown("#### Mensaje del cliente")
st.info(ticket["mensaje"])

st.divider()


# PROCESSAMENTO POR IA

st.subheader("Análisis de inteligencia artificial")

if st.button(
    "Analizar ticket",
    type="primary",
    key=f"analizar_{ticket_id}"
):

    with st.spinner(
        "Analizando ticket y consultando "
        "la documentación interna..."
    ):

        try:

            resultado, metricas = analisar_ticket(
                ticket
            )

            st.session_state.resultados[ticket_id] = {
                "prediccion": resultado,
                "metricas": metricas
            }

            st.rerun()

        except Exception as erro:

            st.error(
                "No fue posible analizar el ticket. "
                "Revisalo manualmente o intentá nuevamente."
            )

            st.caption(
                f"Error técnico: {type(erro).__name__}"
            )


# EXIBIR RESULTADO

if ticket_id in st.session_state.resultados:

    registro = st.session_state.resultados[ticket_id]

    resultado = registro["prediccion"]
    metricas = registro["metricas"]

    col1, col2, col3 = st.columns(3)

    col1.metric(
        "Categoría",
        resultado["categoria"].capitalize()
    )

    col2.metric(
        "Urgencia",
        resultado["urgencia"].capitalize()
    )

    col3.metric(
        "Acción",
        resultado["accion"].capitalize()
    )

    if resultado["urgencia"] == "alta":
        st.error("Ticket de prioridad alta")

    elif resultado["urgencia"] == "media":
        st.warning("Ticket de prioridad media")

    else:
        st.success("Ticket de prioridad baja")

    st.divider()

    if resultado["accion"] == "responder":

        st.success(
            "La IA recomienda responder al cliente."
        )

        st.text_area(
            "Respuesta sugerida — editable",
            value=resultado["respuesta"],
            height=300,
            key=f"respuesta_{ticket_id}"
        )

        st.caption(
            "Revisá la respuesta antes de enviarla."
        )

    else:

        st.warning(
            "La IA recomienda escalar este ticket "
            "para revisión por otro equipo."
        )

    # DOCUMENTOS CITADOS

    st.markdown("#### Fuentes consultadas")

    if resultado["citas"]:

        for cita in resultado["citas"]:

            with st.expander(cita):

                st.markdown(documentos[cita])

    else:

        st.info(
            "No se identificaron documentos aplicables."
        )

    # METRICAS TECNICAS

    with st.expander("Métricas del procesamiento"):

        col1, col2, col3 = st.columns(3)

        col1.metric(
            "Latencia",
            f"{metricas['latencia_segundos']} s"
        )

        col2.metric(
            "Tokens de entrada",
            metricas["tokens_entrada"]
        )

        col3.metric(
            "Tokens de salida",
            metricas["tokens_saida"]
        )

        st.write(
            "**Modelo:**",
            metricas["modelo"]
        )

        st.json(resultado)

    st.download_button(
        "Descargar predicción JSON",
        data=json.dumps(
            resultado,
            ensure_ascii=False,
            indent=2
        ),
        file_name=f"{ticket_id}.json",
        mime="application/json"
    )

else:

    st.info(
        "Seleccioná un ticket y presioná "
        "'Analizar ticket' para comenzar."
    )


# BASE DE CONHECIMENTO

st.divider()

with st.expander("Base de conocimiento completa"):

    for nombre, contenido in documentos.items():

        st.markdown(f"**{nombre}**")

        st.markdown(contenido)

        st.divider()


# RODAPE

st.caption(
    "Cronela — Prueba técnica | "
    "La IA sugiere. El agente decide. "
    "No se envían respuestas automáticamente."
)
