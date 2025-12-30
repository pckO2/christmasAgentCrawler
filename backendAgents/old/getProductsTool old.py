from smolagents import Tool
from smolagents.tools import BaseTool
import json

class GetProductsTool(BaseTool):
    """
    Tool compatible con BaseTool de smolagents.
    - inputs define los parámetros esperados por la herramienta.
    - output_type describe el tipo global (aquí usamos 'object').
    - __call__ implementa la lógica real y su firma debe coincidir con keys de inputs.
    """

    name = "get_products"
    description = "Devuelve productos desde el MCP. Se le pasa una categoría y opcionalmente una palabra de búsqueda."

    # smolagents REQUIRED
    inputs = {
        "category": {
            "type": "string",
            "description": "Categoría del producto (monitores, smartphones, ...)"
        },
        "query": {
            "type": "string",
            "description": "Palabra de búsqueda opcional",
            "required": False
        }
    }

    # outputs = {
    #     "products": {
    #         "type": "list",
    #         "description": "Lista de productos devueltos por el MCP"
    #     }
    # }

    # Obligatorio: tipo global del output
    output_type = "object"   # ← el output será un dict

    # def __init__(self, mcp_client):
    #     self.mcp = mcp_client

    # def forward(self, category: str) -> str:
    #     productos = self.mcp.get_products(category)
    #     return json.dumps(productos)

    # def run(self, category, query):
    #     if query and query.strip() != "":
    #         productos = self.mcp_client.search_products(category, query)
    #     else:
    #         productos = self.mcp_client.list_products(category)

    #     return {
    #         "products": productos
    #     }

    # def forward(self, category, query):
    #     if query and query.strip():
    #         productos = self.mcp_client.search_products(category, query)
    #     else:
    #         productos = self.mcp_client.list_products(category)

    #     return {
    #         "products": productos
    #     }

    def __init__(self, mcp_client):
        # No olvidar llamar al init base si la clase lo requiere (según implementación)
        try:
            super().__init__()
        except TypeError:
            # Algunas versiones no necesitan llamar super().__init__()
            pass
        self.mcp_client = mcp_client

    # IMPORTANTE: la firma debe incluir EXACTAMENTE los nombres de inputs
    def __call__(self, category, query):
        """
        category: str
        query: str | None  -- puede venir '' o None si no se pasa
        """
        # Normalizar query
        if query is None:
            query = ""

        if query and query.strip():
            productos = self.mcp_client.search_products(category, query)
        else:
            productos = self.mcp_client.list_products(category)

        # Devuelve un objeto (dict) como explica output_type
        return {
            "products": productos
        }