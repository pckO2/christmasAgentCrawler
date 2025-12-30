from smolagents import CodeAgent
from OllamaWrapper import OllamaWrapper
import json

class BaseAgent:
    def __init__(self, modelName, fileLoad, role: str | None = None):
        self.modelName = modelName
        self.fileLoad = fileLoad
        self.role = role
        self.llm = OllamaWrapper(modelName)
        # load data
        data = json.load(open(self.fileLoad))
        self.data = data

    def create_agent(self):
        llm = OllamaWrapper(model= self.modelName)

        agent = CodeAgent(
            model= llm,
            tools=[],
            max_steps=1,
            additional_authorized_imports= ["pandas", "numpy", "json"],
        )
        return agent
    