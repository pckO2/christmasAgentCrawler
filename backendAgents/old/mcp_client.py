# import httpx
# import requests
# import sseclient
# import threading
# import json

# class MCPClient:
#     def __init__(self, base_url):
#         self.base_url = base_url #.rstrip("/")
#         self.data = {}  # {categoria: [productos]}

#     def _listen(self, categoria):
#         url = f"{self.base_url}/{categoria}"
#         response = requests.get(url, stream=True)
#         client = sseclient.SSEClient(response)

#         for event in client.events():
#             try:
#                 productos = json.loads(event.data)
#                 self.data[categoria] = productos
#             except Exception:
#                 pass

#     def subscribe(self, categoria):
#         threading.Thread(
#             target=self._listen,
#             args=(categoria,),
#             daemon=True
#         ).start()

#     def get_products(self, categoria):
#         return self.data.get(categoria, [])
    
#     # def list_products(self, category):
#     #     r = httpx.get(f"{self.base_url}/{category}")
#     #     r.raise_for_status()
#     #     return r.json()

#     def list_products(self, category):
#         try:
#             r = httpx.get(f"{self.base_url}/{category}", timeout=20.0)
#             r.raise_for_status()
#             return r.json()
#         except Exception as e:
#             print("Error en list_products:", e)
#             raise

#     def search_products(self, category, q):
#         r = httpx.get(f"{self.base_url}/{category}/search", params={"q": q})
#         r.raise_for_status()
#         return r.json()
# mcp_client.py
import httpx

class MCPClient:
    def __init__(self, base_url):
        self.base_url = base_url.rstrip("/")

    def get(self, category: str):
        """Devuelve la lista completa de productos de una categoría."""
        url = f"{self.base_url}/{category}"
        r = httpx.get(url)
        r.raise_for_status()
        return r.json()
    
    def search_products(self, category, q):
        r = httpx.get(f"{self.base_url}/{category}/search", params={"q": q})
        r.raise_for_status()
        return r.json()
