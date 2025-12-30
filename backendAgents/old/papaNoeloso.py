# papaNoeloso.py
import requests
import httpx
from smolagents import CodeAgent, Tool
from typing import List, Dict, Any

class TokenUsage:
    def __init__(self, input_tokens=0, output_tokens=0, total_tokens=0):
        self.input_tokens = input_tokens
        self.output_tokens = output_tokens
        self.total_tokens = total_tokens

class ChatMessage:
    def __init__(self, content, role="assistant", token_usage=None):
        self.content = content
        self.role = role
        # token_usage ahora es un objeto con los atributos requeridos
        self.token_usage = token_usage or TokenUsage()


class OllamaWrapperInt:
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

# -------------------------------
# TOOL: GetProductsTool
# -------------------------------
class GetProductsTool(Tool):
    name = "get_products"
    description = "Devuelve la lista de productos de una categoría usando el MCP server."

    inputs = {
        "category": {
            "type": "string",
            "description": "Nombre de la categoría de productos",
            "required": True,
        }
    }

    # El tipo puede ser 'object' para evitar problemas
    output_type = "object"

    def __init__(self, mcp_client):
        super().__init__()
        self.mcp = mcp_client

    def forward(self, category: str):
        """Devuelve lista de productos de una categoría."""
        return self.mcp.get(category)

# -------------------------------
# MOCK MCPClient
# -------------------------------
class MCPClient:
    def __init__(self, base_url):
        self.base_url = base_url.rstrip("/")

    def get(self, category: str):
        """Devuelve la lista completa de productos de una categoría."""
        url = f"{self.base_url}/{category}"
        r = httpx.get(url)
        r.raise_for_status()
        return r.json()

# -------------------------------
# Función LLM compatible con SmolAgents
# -------------------------------
def ollama_callable(input_messages=None, prompt=None, **kwargs):
    """
    Convierte ChatMessage a string antes de enviar el payload a Ollama.
    """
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
        "model": "qwen2.5:14b",
        "prompt": prompt,
        "stream": False,
        "options": {"temperature": 0.0}
    }

    response = requests.post("http://localhost:11434/api/generate", json=payload)
    response.raise_for_status()
    data = response.json()
    return data.get("response", "")

# -------------------------------
# Inicialización del agente
# -------------------------------
CATEGORIAS = [
    "objetivos", "monitores", "switch", "cafete", "robots",
    "portatiles", "smartphones", "televisiones", "altavoces"
]

mcp = MCPClient("http://127.0.0.1:8000/mcp/products")
get_products_tool = GetProductsTool(mcp)

llm = OllamaWrapperInt("qwen2.5:14b")

agent = CodeAgent(
    model= llm, #ollama_callable,  # <-- función que convierte ChatMessage a string
    tools=[get_products_tool],
    max_steps=2,
    additional_authorized_imports=["pandas", "json", "heapq"],
)

# -------------------------------
# Consulta
# -------------------------------
query = f"""
Para cada categoría: {', '.join(CATEGORIAS)}:
1) Usa la herramienta get_products(category).
2) Selecciona el producto más barato de cada categoría.
3) Luego, de esos seleccionados, devuelve los 5 más baratos en total.
Devuélvelo en JSON, con campos: category, name, price.
Tienes que tener en cuenta que el precio está en formato de españa donde el decimal se representa con "," y está en € por lo que si vale "120,99€" se tiene que generar el float 120.99
"""

resp = agent.run(query)
print(resp)
