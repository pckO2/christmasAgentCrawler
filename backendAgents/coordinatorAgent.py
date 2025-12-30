# from ollamaWrapper import OllamaWrapper
# import json

# COORD_PROMPT = """
# Eres un COORDINADOR que dedicide cual es el mejor regalo.

# Recibes el análisis de 3 agentes especialistas:
# 1. Melchor (los productos más caros)
# 2. Gaspar (los productos más baratos)
# 3. Baltasar (los productos mejor valorados)

# Debes sintetizar TODAS sus conclusiones en:
# - Qué regalos elegirías para los abuelos
# - Qué regalos elegirías para los padres
# - Qué regalos elegirías para los niños
# - Justificación con criterios de los 3 agentes
# - Cómo combinarían sus recomendaciones

# NO ignores ningún agente.
# NO inventes datos que no aparezcan en los textos.

# ANÁLISIS RECIBIDO:
# {respuestas}

# Genera una respuesta final clara y experta.
# """

# class CoordinatorAgent:

#     def __init__(self, modelName="qwen2.5:14b"):
#         self.llm = OllamaWrapper(modelName)

#     def generate_summary(self, respuestas):
#         text = json.dumps(respuestas, indent=2, ensure_ascii=False)
#         prompt = COORD_PROMPT.format(respuestas=text)

#         return self.llm.generate(prompt)


from ollamaWrapper import OllamaWrapper
import json
import re

COORD_PROMPT = """IDIOMA: ESPAÑOL
RESPONDE EN ESPAÑOL
NO USES INGLÉS

Tienes datos de 3 agentes sobre productos:

{respuestas_formateadas}

TAREA: Recomienda regalos para abuelos, padres y niños.

Usa este formato EXACTO (pero analizando los datos con las información dada, puede haber más de 2 elementos por sección pero máximo 4):

REGALOS PARA ABUELOS:
- Cafetera De'Longhi - 549.90€ (4.7/5) - Fácil de usar para personas mayores
- Televisor Samsung 43" - 399€ (4.7/5) - Tamaño ideal y buena calidad

REGALOS PARA PADRES:
- MacBook Air M4 - 1349€ (4.9/5) - Excelente para trabajo profesional
- Samsung Galaxy S25 Ultra - 1459€ (4.8/5) - Mejor smartphone del mercado

REGALOS PARA NIÑOS:
- Nintendo Switch 2 - 79.99€ (5/5) - Consola perfecta para entretenimiento
- Echo Show 15 - 329€ (4.7/5) - Pantalla interactiva educativa

RESUMEN:
Combiné productos caros de calidad (Melchor), opciones económicas (Gaspar) y mejor valorados (Baltasar).

IMPORTANTE: Responde en ESPAÑOL, usa productos reales de los datos."""

class CoordinatorAgent:

    def __init__(self, modelName="qwen2.5:14b"):
        self.llm = OllamaWrapper(modelName)

    def extraer_datos_productos(self, texto):
        """
        Extrae el diccionario de productos del texto del agente.
        Maneja tanto formato SSE como texto plano.
        """
        try:
            # Limpiar tags SSE si existen
            texto_limpio = texto.replace('[INICIO]', '').replace('[PROCESANDO]', '')
            texto_limpio = texto_limpio.replace('[RESULTADO]', '').replace('[FIN]', '')
            texto_limpio = texto_limpio.replace('Ejecutando agente...', '')
            texto_limpio = texto_limpio.replace('Analizando categorías...', '')
            texto_limpio = texto_limpio.strip()
            
            # Buscar el diccionario entre llaves
            inicio = texto_limpio.find('{')
            fin = texto_limpio.rfind('}')
            
            if inicio != -1 and fin != -1:
                dict_str = texto_limpio[inicio:fin+1]
                
                # Limpiar el string antes de evaluar
                dict_str = dict_str.replace('\n', ' ')
                
                # Evaluar como código Python
                productos = eval(dict_str)
                return productos
            
            print(f"No se encontró diccionario en: {texto_limpio[:100]}...")
            return None
            
        except Exception as e:
            print(f"Error al extraer datos: {e}")
            print(f"Texto problemático: {texto[:200]}...")
            return None

    def formatear_productos(self, productos, nombre_agente):
        """
        Formatea los productos de forma legible para el prompt
        """
        if not productos:
            return f"⚠️  No hay datos válidos de {nombre_agente}"
        
        resultado = []
        for categoria, datos in productos.items():
            if isinstance(datos, dict):
                title = datos.get('title', 'Sin título')
                price = datos.get('price', 'N/A')
                rating = datos.get('rating', 0)
                motivo = datos.get('motivo', '')
                
                # Formatear el precio si es necesario
                if isinstance(price, (int, float)):
                    price_str = f"{price}€"
                else:
                    price_str = str(price)
                
                resultado.append(f"  📦 {categoria.upper()}")
                resultado.append(f"     • Producto: {title}")
                resultado.append(f"     • Precio: {price_str}")
                resultado.append(f"     • Valoración: {rating}/5")
                if motivo:
                    resultado.append(f"     • Criterio: {motivo}")
                resultado.append("")
        
        return "\n".join(resultado)

    def generate_summary(self, respuestas):
        """
        Genera un resumen coordinado de las tres respuestas de agentes
        """
        print("\n" + "="*80)
        print("PROCESANDO RESPUESTAS EN COORDINADOR")
        print("="*80)
        
        # Procesar las respuestas de cada agente
        datos_agentes = {}
        
        for agente, respuesta in respuestas.items():
            print(f"\n--- Procesando {agente} ---")
            if respuesta:
                productos = self.extraer_datos_productos(respuesta)
                datos_agentes[agente] = productos
                if productos:
                    print(f"✓ {agente}: {len(productos)} categorías extraídas")
                else:
                    print(f"✗ {agente}: No se pudieron extraer datos")
            else:
                print(f"✗ {agente}: Sin respuesta")
        
        # Formatear las respuestas de forma clara
        respuestas_formateadas = ""
        
        if 'melchor' in datos_agentes and datos_agentes['melchor']:
            respuestas_formateadas += "╔═══════════════════════════════════════════════╗\n"
            respuestas_formateadas += "║  MELCHOR - Productos MÁS CAROS                ║\n"
            respuestas_formateadas += "╚═══════════════════════════════════════════════╝\n\n"
            respuestas_formateadas += self.formatear_productos(datos_agentes['melchor'], 'Melchor')
            respuestas_formateadas += "\n\n"
        
        if 'gaspar' in datos_agentes and datos_agentes['gaspar']:
            respuestas_formateadas += "╔═══════════════════════════════════════════════╗\n"
            respuestas_formateadas += "║  GASPAR - Productos MÁS BARATOS               ║\n"
            respuestas_formateadas += "╚═══════════════════════════════════════════════╝\n\n"
            respuestas_formateadas += self.formatear_productos(datos_agentes['gaspar'], 'Gaspar')
            respuestas_formateadas += "\n\n"
        
        if 'baltasar' in datos_agentes and datos_agentes['baltasar']:
            respuestas_formateadas += "╔═══════════════════════════════════════════════╗\n"
            respuestas_formateadas += "║  BALTASAR - Productos MEJOR VALORADOS         ║\n"
            respuestas_formateadas += "╚═══════════════════════════════════════════════╝\n\n"
            respuestas_formateadas += self.formatear_productos(datos_agentes['baltasar'], 'Baltasar')
            respuestas_formateadas += "\n\n"
        
        print("\n" + "="*80)
        print("PROMPT FORMATEADO:")
        print("="*80)
        print(respuestas_formateadas[:500] + "...")
        print("="*80 + "\n")
        
        # Generar el prompt final con instrucciones MUY simples
        prompt_completo = f"""Responde en ESPAÑOL.

{COORD_PROMPT.format(respuestas_formateadas=respuestas_formateadas)}

Comienza tu respuesta directamente con "REGALOS PARA ABUELOS:" sin más texto."""
        
        # Generar la respuesta del coordinador
        print("Llamando al modelo LLM...")
        resultado = self.llm.generate(prompt=prompt_completo)
        
        # Manejar diferentes tipos de respuesta
        if hasattr(resultado, 'content'):
            return resultado.content
        elif isinstance(resultado, dict):
            if 'content' in resultado:
                return resultado['content']
            return json.dumps(resultado, indent=2, ensure_ascii=False)
        
        return str(resultado)