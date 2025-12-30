from baseAgent import BaseAgent

class GasparAgent(BaseAgent):
    def __init__(self, modelName):
        super().__init__(modelName)
    
    def generateCharacter(self):
        # self.prompt = "Dime el producto más barato de la categoría 'monitores' y de la categoria 'portatiles'. "
        # self.prompt += "Si una herramienta devuelve muchos productos, resume inmediatamente a uno: el más barato. "
        # self.prompt += "Nunca describas ni reescribas los datos completos devueltos por las herramientas. Solo usa el precio (campo 'price'), la clasificación (campo 'rating') y nombre (campo 'title') para comparar. "
        # self.prompt += "El precio está en el campo 'price' y se representa con formato europeo donde la coma indica separación de decimales."
        # self.prompt += "Puedes eliminar los campos 'url' y 'thumbnail' de lo que te devuelve porque no te van a hacer falta."
        # self.prompt = "Dime el producto más barato de las siguientes categorias:"
        # self.prompt += "'objetivos', 'monitores', 'switch', 'cafete', 'robots', 'portatiles', 'smartphones', 'televisiones' y 'altavoces'"
        # self.prompt += "Cuando haya varias categorías, realiza una llamada a la herramienta por cada categoría. Nunca combines categorías en un solo argumento."
        # self.prompt += "El precio está en el campo 'price' y se representa con formato europeo donde la coma indica separación de decimales."
        # self.prompt += "Puedes eliminar los campos 'url' y 'thumbnail' de lo que te devuelve porque no te van a hacer falta."
        # self.prompt += "No hace falta que busques más información "


        self.prompt = """
            Objetivo:
            Obtener el producto con el precio MAS BAJO por categoría en este orden exacto:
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
            - Si falta price → ignorar producto SIEMPRE
            - Convertir price europeo a número:
                - eliminar "€", puntos, reemplazar coma por punto
                - si conversion falla → ignorar producto
            - Comparar por precio numérico
            - Acumula únicamente el producto con: (price más bajo)
            - En caso de empate: seleccionar el de "title" lexicográficamente menor (alfabético)
            - Guarda también el motivo exacto:
                - "precio menor"
                - "empate en precio, resuelto por orden alfabético"
                - "sin precio disponible, se usó precio=0"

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
    # agent = GasparAgent("qwen2.5:14b")
    # agent.generateCharacter()
    # response = agent.create_agent().run(agent.prompt)
    # print("La respuesta final es:")
    # print(response)
    agent = GasparAgent("qwen2.5:14b")
    response = agent.generate_reponse()
    print("La respuesta final es:")
    print(response)