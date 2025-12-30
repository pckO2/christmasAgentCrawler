from fastapi import FastAPI, Request
#from fastapi.responses import EventSourceResponse
from sse_starlette.sse import EventSourceResponse
from fastapi.middleware.cors import CORSMiddleware
import httpx
import asyncio

app = FastAPI()
# Configuración CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_API = "http://localhost:3000/products"

# Intervalo de refresco en segundos
REFRESH_INTERVAL = 2

async def fetch_products(url: str):
    async with httpx.AsyncClient() as client:
        r = await client.get(url)
        return r.json()

async def sse_generator(url: str):
    while True:
        data = await fetch_products(url)
        yield f"data: {data}\n\n"
        await asyncio.sleep(REFRESH_INTERVAL)

# Endpoint SSE para listar productos de una categoría
@app.get("/mcp/products/{categoria}")
async def products_sse(categoria: str):
    url = f"{BASE_API}/{categoria}"
    return await fetch_products(url)

@app.get("/mcp/products/stream/{categoria}")
async def products_sse(categoria: str):
    url = f"{BASE_API}/{categoria}"
    return EventSourceResponse(sse_generator(url))

# Endpoint SSE para buscar productos de una categoría
@app.get("/mcp/products/{categoria}/search")
async def products_search_sse(categoria: str, request: Request):
    q = request.query_params.get("q", "")
    url = f"{BASE_API}/{categoria}/search?q={q}"
    return await fetch_products(url)


# Endpoint SSE para buscar productos de una categoría
@app.get("/mcp/products/stream/{categoria}/search")
async def products_search_sse(categoria: str, request: Request):
    q = request.query_params.get("q", "")
    url = f"{BASE_API}/{categoria}/search?q={q}"
    return EventSourceResponse(sse_generator(url))