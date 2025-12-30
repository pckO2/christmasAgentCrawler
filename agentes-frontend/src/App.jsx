import { useState } from 'react';
import { PlayCircle, Loader2, CheckCircle2, Crown, AlertCircle } from 'lucide-react';

const API_BASE = 'http://localhost:8888';

function App() {
  const [agentesData, setAgentesData] = useState({
    melchor: { output: '', loading: false, completed: false },
    gaspar: { output: '', loading: false, completed: false },
    baltasar: { output: '', loading: false, completed: false },
  });
  
  const [coordinador, setCoordinador] = useState({
    output: '',
    loading: false,
    completed: false
  });

  const [ejecutando, setEjecutando] = useState(false);

  // Función mejorada para consumir el stream de un agente
  const fetchAgentStream = async (nombre) => {
    setAgentesData(prev => ({
      ...prev,
      [nombre]: { ...prev[nombre], loading: true, output: '', completed: false }
    }));

    try {
      const response = await fetch(`${API_BASE}/agente/${nombre}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          console.log(`${nombre} stream completado`);
          break;
        }

        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;
        
        // Procesar líneas completas
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Guardar línea incompleta
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const content = line.slice(6).trim();
            if (content) {
              // Agregar salto de línea después de cada tag
              if (content.startsWith('[INICIO]') || content.startsWith('[PROCESANDO]') || content.startsWith('[FIN]')) {
                fullText += content + '\n';
              } else if (content.startsWith('[RESULTADO]')) {
                fullText += '\n' + content.slice(11).trim(); // Quitar el tag [RESULTADO]
              } else {
                fullText += content;
              }
              
              setAgentesData(prev => ({
                ...prev,
                [nombre]: { ...prev[nombre], output: fullText }
              }));
            }
          } else if (line.trim() && !line.startsWith(':')) {
            // Si no es SSE, acumular como texto plano
            fullText += line;
            setAgentesData(prev => ({
              ...prev,
              [nombre]: { ...prev[nombre], output: fullText }
            }));
          }
        }
      }

      // Procesar cualquier contenido restante en el buffer
      if (buffer.trim()) {
        if (buffer.startsWith('data: ')) {
          fullText += buffer.slice(6).trim();
        } else {
          fullText += buffer;
        }
        setAgentesData(prev => ({
          ...prev,
          [nombre]: { ...prev[nombre], output: fullText }
        }));
      }

      setAgentesData(prev => ({
        ...prev,
        [nombre]: { ...prev[nombre], loading: false, completed: true }
      }));

      console.log(`${nombre} finalizado con ${fullText.length} caracteres`);
      return fullText;

    } catch (error) {
      console.error(`Error en ${nombre}:`, error);
      setAgentesData(prev => ({
        ...prev,
        [nombre]: { 
          ...prev[nombre], 
          loading: false, 
          output: `Error: ${error.message}`,
          completed: false
        }
      }));
      return '';
    }
  };

  // Función para llamar al coordinador
  const fetchCoordinador = async (respuestas) => {
    setCoordinador({ output: '', loading: true, completed: false });

    try {
      const params = new URLSearchParams({
        melchor: respuestas.melchor || '',
        gaspar: respuestas.gaspar || '',
        baltasar: respuestas.baltasar || ''
      });

      console.log('Llamando al coordinador...');

      //const response = await fetch(`${API_BASE}/coordinar?${params}`);
      const response = await fetch(`${API_BASE}/coordinarPost`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          melchor: respuestas.melchor || '',
          gaspar: respuestas.gaspar || '',
          baltasar: respuestas.baltasar || ''
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Respuesta del coordinador:', data);

      // Convertir el resultado a string si es un objeto
      let outputText = data.coordinador;
      if (typeof outputText === 'object') {
        outputText = JSON.stringify(outputText, null, 2);
      }

      setCoordinador({
        output: outputText || 'Sin respuesta',
        loading: false,
        completed: true
      });
    } catch (error) {
      console.error('Error en coordinador:', error);
      setCoordinador({
        output: `Error: ${error.message}`,
        loading: false,
        completed: false
      });
    }
  };

  // Ejecutar todo el flujo
  const ejecutarTodo = async () => {
    setEjecutando(true);
    setCoordinador({ output: '', loading: false, completed: false });

    console.log('Iniciando ejecución de agentes...');

    // Ejecutar los 3 agentes en paralelo
    const [melchorOutput, gasparOutput, baltasarOutput] = await Promise.all([
      fetchAgentStream('melchor'),
      fetchAgentStream('gaspar'),
      fetchAgentStream('baltasar')
    ]);

    console.log('Todos los agentes completados');
    console.log('Melchor:', melchorOutput.substring(0, 100));
    console.log('Gaspar:', gasparOutput.substring(0, 100));
    console.log('Baltasar:', baltasarOutput.substring(0, 100));

    // Llamar al coordinador con los resultados
    await fetchCoordinador({
      melchor: melchorOutput,
      gaspar: gasparOutput,
      baltasar: baltasarOutput
    });

    setEjecutando(false);
    console.log('Ejecución completa');
  };

  const resetear = () => {
    setAgentesData({
      melchor: { output: '', loading: false, completed: false },
      gaspar: { output: '', loading: false, completed: false },
      baltasar: { output: '', loading: false, completed: false },
    });
    setCoordinador({ output: '', loading: false, completed: false });
    setEjecutando(false);
  };

  const todosCompletados = agentesData.melchor.completed && 
                           agentesData.gaspar.completed && 
                           agentesData.baltasar.completed;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-2 flex items-center justify-center gap-3">
            <Crown className="text-yellow-400" size={48} />
            Los Tres Reyes Magos
          </h1>
          <p className="text-purple-200 text-lg">Sistema de Agentes Autónomos</p>
        </div>

        {/* Botones de control */}
        <div className="flex gap-4 justify-center mb-8">
          <button
            onClick={ejecutarTodo}
            disabled={ejecutando}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold transition-all transform hover:scale-105 disabled:scale-100"
          >
            {ejecutando ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Ejecutando...
              </>
            ) : (
              <>
                <PlayCircle size={20} />
                Ejecutar Agentes
              </>
            )}
          </button>

          <button
            onClick={resetear}
            disabled={ejecutando}
            className="bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold transition-all"
          >
            Resetear
          </button>
        </div>

        {/* Grid de agentes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {Object.entries(agentesData).map(([nombre, data]) => (
            <div key={nombre} className="bg-white/10 backdrop-blur-md rounded-xl p-6 shadow-2xl border border-white/20">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-white capitalize">
                  {nombre}
                </h2>
                {data.loading && <Loader2 className="animate-spin text-yellow-400" size={24} />}
                {data.completed && <CheckCircle2 className="text-green-400" size={24} />}
                {!data.loading && !data.completed && data.output.startsWith('Error') && (
                  <AlertCircle className="text-red-400" size={24} />
                )}
              </div>
              
              <div className="bg-black/30 rounded-lg p-4 min-h-[200px] max-h-[400px] overflow-y-auto">
                <pre className="text-gray-100 text-sm whitespace-pre-wrap font-mono">
                  {data.output || (data.loading ? 'Generando respuesta...' : 'Esperando ejecución...')}
                </pre>
              </div>
            </div>
          ))}
        </div>

        {/* Coordinador */}
        {(todosCompletados || coordinador.loading || coordinador.completed) && (
          <div className="bg-gradient-to-r from-yellow-500/20 to-amber-600/20 backdrop-blur-md rounded-xl p-8 shadow-2xl border-2 border-yellow-400/50">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-3xl font-bold text-yellow-300 flex items-center gap-3">
                <Crown className="text-yellow-400" size={32} />
                Coordinador
              </h2>
              {coordinador.loading && <Loader2 className="animate-spin text-yellow-400" size={28} />}
              {coordinador.completed && <CheckCircle2 className="text-green-400" size={28} />}
            </div>
            
            <div className="bg-black/40 rounded-lg p-6 min-h-[150px]">
              <pre className="text-gray-100 text-base whitespace-pre-wrap font-mono">
                {coordinador.output || (coordinador.loading ? 'Coordinando respuestas...' : 'Esperando resultados de los agentes...')}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;