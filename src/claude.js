const axios = require('axios');
const SYSTEM_PROMPT = require('./prompt');

const conversaciones = new Map();

async function obtenerRespuesta(telefono, mensajeUsuario) {
  if (!conversaciones.has(telefono)) {
    conversaciones.set(telefono, []);
  }

  const historial = conversaciones.get(telefono);

  historial.push({
    role: 'user',
    content: mensajeUsuario
  });

  // Limitar historial a últimos 10 mensajes para no exceder tokens
  const historialReciente = historial.slice(-10);

  const response = await axios.post(
    'https://api.anthropic.com/v1/messages',
    {
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: SYSTEM_PROMPT,
      messages: historialReciente
    },
    {
      headers: {
        'x-api-key': process.env.CLAUDE_API_KEY,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json'
      }
    }
  );

  const respuesta = response.data.content[0].text;

  historial.push({
    role: 'assistant',
    content: respuesta
  });

  return respuesta;
}

module.exports = { obtenerRespuesta };
