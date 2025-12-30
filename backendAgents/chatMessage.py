from tokenUsage import TokenUsage

class ChatMessage:
    def __init__(self, content, role="assistant", token_usage=None):
        self.content = content
        self.role = role
        # token_usage ahora es un objeto con los atributos requeridos
        self.token_usage = token_usage or TokenUsage()