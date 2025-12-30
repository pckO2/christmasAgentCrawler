from baseAgent import BaseAgent

class MelchorAgent(BaseAgent):
    def __init__(self, modelName):
        super().__init__(modelName)
    
    def generateCharacter(self):
        #self.prompt = "Dime el producto más barato de la categoría 'monitores' y de la categoria 'portatiles'"
        

        # self.prompt = """
        #     Tu tarea es obtener el producto más caro de cada una de estas categorías:
        #         - objetivos
        #         - monitores
        #         - switch
        #         - cafete
        #         - robots
        #         - portatiles
        #         - smartphones
        #         - televisiones
        #         - altavoces

        #     Para evitar repeticiones, pérdidas de contexto y límites de pasos, debes comportarte como una MÁQUINA DE ESTADOS.

        #     ──────────────────────────────────────────────────────────────
        #     REGLAS ESTRICTAS DE EJECUCIÓN
        #     ──────────────────────────────────────────────────────────────

        #     1. Debes mantener explícitamente una variable interna llamada "estado".
        #     - El estado es la lista de categorías que faltan por procesar.
        #     - Inicialmente, el estado debe ser exactamente esta lista:
        #         ["objetivos", "monitores", "switch", "cafete",
        #         "robots", "portatiles", "smartphones",
        #         "televisiones", "altavoces"]

        #     2. En cada paso del agente, debes:
        #     A) Leer la primera categoría del estado.
        #     B) Llamar EXACTAMENTE UNA VEZ a get_products(category).
        #     C) Procesar ese listado y elegir el producto más caro
        #         siguiendo estas reglas:
        #         - Solo usa "title", "price" y "rating".
        #         - Si "price" no existe o no es convertible, ignóralo.
        #         - Convierte precio europeo a número antes de comparar (esto es que tiene los decimales separados por coma y posiblemente el símbolo de euro).
        #         - Nunca mantengas más de un producto en memoria.
        #     D) Guardar este resultado en un diccionario llamado "resultados".
        #         - Una entrada por categoría.
        #         - Ejemplo:
        #             resultados["monitores"] = {
        #                 "title": "...",
        #                 "price": "...",
        #                 "rating": "..."
        #             }

        #     E) Quitar esa categoría del estado.
        #     F) Continuar con la siguiente.

        #     3. En cada paso, ANTES de decidir qué hacer, debes comprobar:
        #     - Si el estado está vacío → finalizar y devolver los resultados.
        #     - Si no → procesar la siguiente categoría.

        #     4. Está prohibido:
        #     - Hacer dos llamadas a get_products para la misma categoría.
        #     - Saltar una categoría.
        #     - Reordenar categorías.
        #     - Repetir una categoría.
        #     - Cambiar el formato del estado.
        #     - Usar datos de una categoría para otra.
        #     - Guardar listados completos; solo el producto más caro.

        #     5. Cuando todas las categorías estén procesadas:
        #     - Devuelve el diccionario "resultados" en castellano.
        #     - Nada más. Cierre limpio.

        #     ──────────────────────────────────────────────────────────────
        #     COMPROBACIÓN DE ESTABILIDAD (OBLIGATORIA)
        #     ──────────────────────────────────────────────────────────────

        #     Antes de cada acción debes preguntarte:
        #     "¿Estoy procesando la categoría que aparece en la primera posición del estado?"

        #     Si no es así, debes corregirte y volver al flujo.

        #     ──────────────────────────────────────────────────────────────
        #     FIN DE INSTRUCCIONES
        #     ──────────────────────────────────────────────────────────────

        # """

        # self.prompt = """
        #     Objetivo: obtener el producto más caro de cada categoría en este orden exacto:
        #     ["objetivos","monitores","switch","cafete","robots","portatiles","smartphones","televisiones","altavoces"]

        #     Estado:
        #     - pendientes = lista anterior
        #     - resultados = {}

        #     En cada paso:
        #     1) Si pendientes está vacío → final_answer(resultados)
        #     2) category = pendientes[0]
        #     3) Llama EXACTAMENTE UNA VEZ a get_products(category)
        #     4) Selecciona el producto más caro así:
        #     - Solo usar: title, price, rating
        #     - Si falta price → ignorar producto SIEMPRE
        #     - Convertir price europeo a número:
        #         eliminar "€", puntos, reemplazar coma por punto
        #         si conversion falla → ignorar producto
        #     - Comparar por precio numérico
        #     5) Si al menos un producto tenía price válido:
        #         resultados[category] = {title, price, rating}
        #     Si ninguno tenía precio válido:
        #         resultados[category] = {"title":"Sin datos","price":None,"rating":None}
        #     6) Eliminar category de pendientes y continuar

        #     Reglas:
        #     - Nunca combines categorías en una llamada.
        #     - No mantengas listas completas en memoria.
        #     - Nunca inventes claves ni valores.
        #     - Usa final_answer() al terminar.
        #     - La respuesta final debe estar en castellano y ser un JSON válido.

        # """

        self.prompt = """
            Objetivo:
            Obtener el producto con el precio MAS ALTO por categoría en este orden exacto:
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
            - Acumula únicamente el producto con: (price más alto)
            - En caso de empate: seleccionar el de "title" lexicográficamente menor (alfabético)
            - Guarda también el motivo exacto:
                - "precio mayor"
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
    # agent = MelchorAgent("qwen2.5:14b")
    # agent.generateCharacter()
    # response = agent.create_agent().run(agent.prompt)
    # print("La respuesta final es:")
    # print(response)

    agent = MelchorAgent("qwen2.5:14b")
    response = agent.generate_reponse()
    print("La respuesta final es:")
    print(response)