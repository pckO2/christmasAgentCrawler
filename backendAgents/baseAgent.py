from smolagents import CodeAgent
from mcpGetProductsTool import MCPGetProductsTool
from ollamaWrapper import OllamaWrapper

BASE_URL = "http://127.0.0.1:8000"

class BaseAgent:

    def __init__(self, modelName):
        self.modelName = modelName
        self.get_products_tool = MCPGetProductsTool(BASE_URL)

    def create_agent(self):
        self.myAgent = CodeAgent(
            model= OllamaWrapper(model= self.modelName),
            tools=[self.get_products_tool],
            max_steps=10,
            additional_authorized_imports= ["json"],
        )
        return self.myAgent
    
    def generateCharacter(self):
        self.prompt = "No hagas nada"

    def generate_response(self):
        self.generateCharacter()
        self.create_agent()
        #return self.myAgent.run(self.prompt)
        # Enviar inicio
        # yield f"data: [INICIO] Ejecutando agente...\n\n"
        
        try:
            # # El agente puede tener logs o steps internos
            # # Por ahora enviamos el proceso completo
            # yield f"data: [PROCESANDO] Analizando categorías...\n\n"
            
            # Ejecutar el agente (esto puede tomar tiempo)
            resultado = self.myAgent.run(self.prompt)
            
            # # Enviar el resultado final
            # yield f"data: [RESULTADO] {result}\n\n"
            yield f"data: {resultado}\n\n"
            # yield f"data: [FIN]\n\n"
            
        except Exception as e:
            yield f"data: [ERROR] {str(e)}\n\n"