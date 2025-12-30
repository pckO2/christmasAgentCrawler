# getProductsTool.py
from smolagents import Tool
from typing import List, Dict, Any

class GetProductsTool(Tool):
    name = "get_products"
    description = "Devuelve la lista de productos de una categoría usando el MCP server."

    # 🔥 IMPORTANTE: definir inputs
    inputs = {
        "category": {
            "type": "string",
            "description": "Nombre de la categoría de productos",
            "required": True,
        }
    }

    # Tipo del output para documentación interna
    output_type = "object"

    def __init__(self, mcp_client):
        super().__init__()
        self.mcp = mcp_client

    # def forward(self, category: str) -> List[Dict[str, Any]]:
    #     """Devuelve lista de productos de una categoría."""
    #     return self.mcp.get(category)

    def forward(self, category: str) -> List[Dict[str, Any]]: #list[dict]:
        """Devuelve lista de productos de una categoría."""
        try:
            products = self.mcp.get(category)
            return products if products else []
        except Exception as e:
            print(f"Error obteniendo productos para {category}: {e}")
            return []
