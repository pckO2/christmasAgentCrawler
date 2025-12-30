from smolagents import Tool
import requests

class MCPGetProductsTool(Tool):
    name = "get_products"
    description = "Obtiene productos de una categoría desde el MCP Server"

    # SOLO inputs — NADA MÁS
    inputs = {
        "category": {
            "type": "string",
            "description": "Nombre de la categoría de productos",
            "required": True,
        }
    }

    # output_type VALIDO
    output_type = "object"

    def __init__(self, base_url):
        super().__init__()
        self.base_url = base_url

    # forward DEBE COINCIDIR CON inputs
    def forward(self, category: str):
        try:
            url = f"{self.base_url}/mcp/products/{category}"
            r = requests.get(url, timeout=20)
            r.raise_for_status()
            return r.json()  # <- OK para json
        except Exception as e:
            return {"error": str(e)}