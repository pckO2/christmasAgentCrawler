# from smolagents import CodeAgent
# from ollama import chat
# from mcp_client import MCPClient
# from getProductsTool import GetProductsTool
# from OllamaWrapper import OllamaWrapper

# # class OllamaLLM:
# #     def __call__(self, prompt):
# #         res = chat(model="qwen2.5:14b", messages=[{"role": "user", "content": prompt}])
# #         return res["message"]["content"]

# # MCP
# mcp = MCPClient("http://127.0.0.1:8000/mcp/products")

# # # Suscribimos categorías
# # categorias = ["objetivos", "monitores", "switch", "cafete", "robots", "portatiles", "smartphones", "televisiones", "altavoces"]

# # for c in categorias:
# #     mcp.subscribe(c)

# # Tools
# tools = [GetProductsTool(mcp)]

# llm = OllamaWrapper("qwen2.5:14b")

# # Agente
# agent = CodeAgent(
#             model= llm,
#             tools=tools,
#             max_steps=3,
#             additional_authorized_imports= ["pandas", "numpy", "json"],
#         )

# query = """
# Dame el producto más barato de cada categoría.
# objetivos, monitores, switch, cafete, robots, portatiles, smartphones, televisiones, altavoces.
# Usa la tool get_products para recuperar la lista.
# """
# resp = agent.run(query)
# print(resp)


# papaNoelAgent.py
from smolagents import CodeAgent
from OllamaWrapper import OllamaWrapper
from mcp_client import MCPClient
from getProductsTool import GetProductsTool

CATEGORIAS = [
    "objetivos", "monitores", "switch", "cafete", "robots",
    "portatiles", "smartphones", "televisiones", "altavoces"
]

mcp = MCPClient("http://127.0.0.1:8000/mcp/products")
get_products_tool = GetProductsTool(mcp)

llm = OllamaWrapper("qwen2.5:14b")

agent = CodeAgent(
    model=llm,
    tools=[get_products_tool],  # ← corregido
    max_steps=4,
    additional_authorized_imports=["pandas", "json"],
)

query = f"""
Para cada categoría: {", ".join(CATEGORIAS)}:
1) Usa la herramienta get_products(category).
2) Selecciona el producto más barato de cada categoría.
3) Luego, de esos seleccionados, devuelve los 5 más baratos en total.
Devuélvelo en JSON.
"""

resp = agent.run(query)
print(resp)
