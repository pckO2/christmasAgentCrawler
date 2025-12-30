# # test_tool.py
# from mcp_client import MCPClient
# from getProductsTool import GetProductsTool

# mcp = MCPClient("http://localhost:8000/mcp/products/")
# tool = GetProductsTool(mcp)


# # Llamada posicional (asegúrate de que la firma se cumple)
# print("Llamamos a monitores completo")
# print("Monitores (lista):", tool("monitores", ""))

# # Búsqueda
# print("Llamamos a smartphones buscando iphone")
# print("Smartphones (search 'iphone'):", tool("smartphones", "iphone"))


import httpx

#print(httpx.get("http://localhost:8000/mcp/products/monitores").json())

with httpx.stream("GET", "http://localhost:8000/mcp/products/stream/monitores") as r:
     for chunk in r.iter_text():
         print("CHUNK:", chunk)