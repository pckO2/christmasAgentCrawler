from smolagents import CodeAgent
import json
import requests

class OllamaWrapper:

    def __init__(self, model="qwen2.5:14b"):
        self.model = model
        self.url = "http://localhost:11434/api/generate"

    def generate(self, prompt):
        payload = {
            "model": self.model,
            "prompt": prompt,
            "stream": True,
            "options": {
                "temperature": 0.0
            }
        }

        response = requests.post(self.url, json=payload, stream=True)

        if response.status_code != 200:
            raise Exception(f"Ollama error {response.status_code}: {response.text}")

        # Ollama envía línea por línea cada JSON
        for line in response.iter_lines():
            if not line:
                continue
            try:
                data = json.loads(line.decode("utf-8"))
                token = data.get("response", "")
                if token:
                    yield token
            except:
                continue


class MelchorAgent:
    

    def create_agent(self):
        llm = OllamaWrapper(model= self.modelName)

        agent = CodeAgent(
            model= llm,
            tools=[],
            max_steps=1,
            additional_authorized_imports= ["pandas", "numpy", "json"],
        )
        return agent

    def chunk_data(self, chunk_size=5):
        """
        Generator that yields chunks of data.
        """
        for i in range(0, len(self.data), chunk_size):
            yield self.data[i:i + chunk_size]

    # def summarize_chunkLocal(self, chunk):
    #     summaries = []

    #     for p in chunk:
    #         summary = {
    #             "name": p.get("name"),
    #             "preferred_position": p.get("preferred_position"),
    #             "other_positions": p.get("other_positions", []),
    #             "ppg": p.get("stats_season", {}).get("points_per_game"),
    #             "apg": p.get("stats_season", {}).get("assists_per_game"),
    #             "rpg": p.get("stats_season", {}).get("rebounds_per_game"),
    #             "fg_pct": p.get("stats_season", {}).get("field_goal_percentage"),
    #             "3pt_pct": p.get("stats_season", {}).get("three_point_percentage"),
    #             "ft_pct": p.get("stats_season", {}).get("free_throw_percentage"),
    #             "tov_per_game": p.get("stats_season", {}).get("turnovers_per_game"),
    #             "pf_per_game": p.get("stats_season", {}).get("personal_fouls_per_game"),
    #             "stpg":  p.get("stats_season", {}).get("steals_per_game"),
    #             "bpg": p.get("stats_season", {}).get("blocks_per_game"),
    #             "minutes_per_game": p.get("stats_season", {}).get("minutes_per_game"),
    #             "off_rating": p.get("stats_season", {}).get("offensive_rating"),
    #             "def_rating": p.get("stats_season", {}).get("defensive_rating"),
    #             "available": p.get("medical_status", {}).get("available"),
    #         }
    #         summaries.append(summary)

    #     return summaries
    

class MelchorAgent():
    def __init__(self, modelName, fileLoad, role: str | None = None):
        self.modelName = modelName
        self.fileLoad = fileLoad
        self.role = role
        self.llm = OllamaWrapper(modelName)
        # load data
        data = json.load(open(self.fileLoad))
        self.data = data["objects"]

    
    def build_final_prompt(self, summaries):
        summaries_json = json.dumps(summaries, indent=2, ensure_ascii=False)

        self.final_prompt  = "Eres un experto en calidad de productos. Quiero que generes la mejor selección de productos basado sólamente en los datos proporcionados."
        self.final_prompt  += " Quiero que lo hagas para todas las categorias que se pueden consultar: objetivos, monitores, switch, cafete, robots, portatiles, smartphones, televisiones y altavoces"
        self.final_prompt  += " Asegúrate de seleccionar solo productos del conjunto de datos proporcionado y no duplicar productos."
        self.final_prompt  += " Utiliza los datos, incluida la información en la descripción completa, para justificar tus elecciones y proporciona un breve resumen de por qué has elegido esta seleccion."
        self.final_prompt  += " Recuerda que no hay código dentro de este prompt, así que no es necesario ejecutar nada, solo analiza los datos proporcionados por la lista dada"
        self.final_prompt  += " Proporciona una breve resumen de por qué has elegido esta alineación."
        self.final_prompt  += " Esta es la lista sobre la que te tienes que basar (esto NO es código, solo datos en formato JSON) no hay que coger datos de fuera de ella ni productos que no estén en ella: " + summaries_json

    def generate_information(self):
        summaries = []

        for chunk in self.chunk_data():
            summary = chunk #self.summarize_chunkLocal(chunk) 
            summaries.extend(summary)    

        self.build_final_prompt(summaries)      
        for token in self.llm.generate(self.final_prompt):
            yield f"data: {token}\n\n"