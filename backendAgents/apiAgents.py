from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi import Body

from melchorAgent import MelchorAgent
from gasparAgent import GasparAgent
from baltasarAgent import BaltasarAgent
from coordinatorAgent import CoordinatorAgent
from respuestasAgentes import RespuestasAgentes


# Instantiate agents (1 vez, fuera del request loop)
AGENTS = {
    "melchor": MelchorAgent(modelName="qwen2.5:14b"),
    "gaspar":  GasparAgent(modelName="qwen2.5:14b"),
    "baltasar": BaltasarAgent(modelName="qwen2.5:14b"),
}

COORD = CoordinatorAgent(modelName="qwen2.5:14b")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8888", "http://localhost:5173"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- STREAM GENERATOR ------------------------------

def stream(agent):
    """
    Devuelve el generador del agente sin añadir lógica; máximo rendimiento.
    """
    for chunk in agent.generate_response():
        yield chunk


# --- ENDPOINT ÚNICO PARA AGENTES -------------------

@app.get("/agente/{nombre}")
def run_agent(nombre: str):
    """
    Devuelve la salida SSE de Melchor, Gaspar o Baltasar.
    Sin prompts. Son 100% autónomos.
    """
    nombre = nombre.lower()

    if nombre not in AGENTS:
        raise HTTPException(status_code=404, detail="Agente no encontrado")

    agent = AGENTS[nombre]
    return StreamingResponse(stream(agent), media_type="text/event-stream")


# --- COORDINADOR POR GET ---------------------------

@app.get("/coordinar")
def coordinar(
    melchor: str = Query(None),
    gaspar: str = Query(None),
    baltasar: str = Query(None)
):
    """
    El cliente llama a los agentes, recoge su output, y los pasa aquí por GET.
    Sin POST. Sin prompts.
    El coordinador genera un resumen autónomo.
    """
    respuestas = {
        "melchor": melchor,
        "gaspar": gaspar,
        "baltasar": baltasar,
    }

    resumen = COORD.generate_summary(respuestas)
    return {"coordinador": resumen}


# @app.post("/coordinarPost")
# def coordinar(respuestas: RespuestasAgentes = Body(...)):
#     """
#     Recibe por POST las respuestas de Melchor, Gaspar y Baltasar
#     y genera el resumen del coordinador (El Grinch).
#     """
#     resumen = COORD.generate_summary({
#         "melchor": respuestas.melchor,
#         "gaspar": respuestas.gaspar,
#         "baltasar": respuestas.baltasar,
#     })

#     return {"coordinador": resumen}

@app.post("/coordinarPost")
async def coordinar_post(respuestas: RespuestasAgentes = Body(...)):
    """
    Recibe las 3 respuestas generadas por los agentes y las resume en un análisis final.
    """
    respuestas_dict = {
        "melchor": respuestas.melchor,
        "gaspar": respuestas.gaspar,
        "baltasar": respuestas.baltasar
    }
    
    print("=" * 80)
    print("DATOS RECIBIDOS EN COORDINADOR:")
    print("-" * 80)
    print(f"Melchor: {respuestas.melchor[:200]}...")
    print(f"Gaspar: {respuestas.gaspar[:200]}...")
    print(f"Baltasar: {respuestas.baltasar[:200]}...")
    print("=" * 80)
    
    resumen = COORD.generate_summary(respuestas_dict)
    
    print("=" * 80)
    print("RESPUESTA DEL COORDINADOR:")
    print("-" * 80)
    print(resumen)
    print("=" * 80)
    
    return {"coordinador": resumen}