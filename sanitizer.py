import re


# PADROES DE DADOS SENSIVEIS

PADRAO_EMAIL = (
    r"[A-Za-z0-9._%+-]+@"
    r"[A-Za-z0-9.-]+\.[A-Za-z]{2,}"
)

PADRAO_CREDENCIAL = (
    r"(?i)\b"
    r"(senha|contrase(?:ñ|n)a|password|clave)"
    r"\s*(?:é|es|:|=)\s*"
    r"[^\s,;]+"
)

PADRAO_API_KEY = (
    r"\bsk-[A-Za-z0-9_-]{10,}\b"
)


# SANITIZAR TEXTO

def sanitizar_texto(texto):

    texto = re.sub(
        PADRAO_EMAIL,
        "[EMAIL_OCULTO]",
        texto
    )

    texto = re.sub(
        PADRAO_CREDENCIAL,
        r"\1: [CREDENCIAL_OCULTA]",
        texto
    )

    texto = re.sub(
        PADRAO_API_KEY,
        "[API_KEY_OCULTA]",
        texto
    )

    return texto


# SANITIZAR TICKET

def sanitizar_ticket(ticket):

    ticket_seguro = ticket.copy()

    for campo in ["asunto", "mensaje"]:

        if isinstance(ticket_seguro.get(campo), str):

            ticket_seguro[campo] = sanitizar_texto(
                ticket_seguro[campo]
            )

    return ticket_seguro


# TESTES INDEPENDENTES

if __name__ == "__main__":

    exemplos = [
        (
            "Meu email é cliente@example.com",
            "[EMAIL_OCULTO]"
        ),
        (
            "Minha senha é Exemplo123",
            "[CREDENCIAL_OCULTA]"
        ),
        (
            "Mi contraseña es Prueba456",
            "[CREDENCIAL_OCULTA]"
        ),
        (
            "Password: Teste789",
            "[CREDENCIAL_OCULTA]"
        ),
        (
            "Minha API key: sk-exemplo123456789",
            "[API_KEY_OCULTA]"
        )
    ]

    print("=== TESTES DE SANITIZACAO ===\n")

    for original, esperado in exemplos:

        resultado = sanitizar_texto(original)

        assert esperado in resultado

        print("Original:", original)
        print("Sanitizado:", resultado)
        print("TESTE OK\n")

    texto_normal = "Esqueci minha senha."

    assert sanitizar_texto(texto_normal) == texto_normal

    print("Texto normal preservado: OK")
    print("\nTodos os testes passaram!")
