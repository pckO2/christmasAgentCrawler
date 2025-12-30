from baseAgent import BaseAgent

class BaltasarAgent(BaseAgent):
    def __init__(self, modelName):
        super().__init__(modelName)
    
    def generateCharacter(self):
        self.prompt = """
            Objetivo:
            Obtener el producto con MEJOR rating por categoría en este orden exacto:
            ["objetivos","monitores","switch","cafete","robots","portatiles","smartphones","televisiones","altavoces"]

            Estado:
            - pendientes = lista anterior
            - resultados = {}

            Algoritmo por categoría:
            1. Si pendientes está vacío → final_answer(resultados)
            2. category = pendientes[0]
            3. Llama UNA SOLA VEZ a get_products(category)

            Selección del ganador de la categoría:
            - Usar SOLO las claves: title, price, rating.
            - Si falta "title" → ignorar producto.
            - Si falta "rating" → rating = 0.
            - rating debe convertirse a número; si falla, rating = 0.
            - Acumula únicamente el producto con:
                (rating más alto)
            En caso de empate:
                seleccionar el de "title" lexicográficamente menor (alfabético)
            - Guarda también el motivo exacto:
                - "mejor rating"
                - "empate en rating, resuelto por orden alfabético"
                - "sin rating disponible, se usó rating=0"

            Resultado por categoría:
            resultados[category] = {
                "title": ganador.title,
                "price": ganador.price,
                "rating": ganador.rating,
                "motivo": motivo
            }

            Después elimina category de pendientes y continúa.

            Reglas:
            - Nunca combines categorías en una llamada.
            - No mantengas listas completas en memoria.
            - No describas los datos completos de la herramienta.
            - No inventes claves ni valores.
            - La respuesta final debe estar en castellano y ser un JSON válido.

        """

if __name__ == "__main__":
    # agent = BaltasarAgent("qwen2.5:14b")
    # agent.generateCharacter()
    # response = agent.create_agent().run(agent.prompt)
    # print("La respuesta final es:")
    # print(response)

    agent = BaltasarAgent("qwen2.5:14b")
    response = agent.generate_reponse()
    print("La respuesta final es:")
    print(response)