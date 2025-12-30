from chatMessage import ChatMessage
from tokenUsage import TokenUsage
import requests

class OllamaWrapper:
    def __init__(self, model="qwen2.5:14b"):
        self.model = model
        self.url = "http://localhost:11434/api/generate"

    def generate(self, input_messages=None, prompt=None, **kwargs):
        # Convierte ChatMessage a string si existen
        if input_messages is not None:
            lines = []
            for m in input_messages:
                role = getattr(m, "role", "user")
                content = getattr(m, "content", str(m))
                lines.append(f"{role}: {content}")
            prompt = "\n".join(lines)

        if prompt is None:
            raise ValueError("Se debe pasar prompt o input_messages")

        payload = {
            "model": self.model,
            "prompt": prompt,
            "stream": False,
            "options": {"temperature": 0.0}
        }

        response = requests.post(self.url, json=payload)
        response.raise_for_status()
        data = response.json()

        # Devuelve ChatMessage con token_usage como objeto
        return ChatMessage(
            content=data.get("response", ""),
            role="assistant",
            token_usage=TokenUsage(input_tokens=0, output_tokens=0, total_tokens=0)
        )