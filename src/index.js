require('dotenv').config();
const express = require('express');
const { obtenerRespuesta } = require('./claude');
const { enviarMensaje } = require('./whatsapp');

const app = express();
app.use(express.json());

const VERIFY_TOKEN = process.env.VERIFY_TOKEN;

// Verificación del webhook con Meta
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('Webhook verificado ✅');
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// Recibir mensajes de WhatsApp
app.post('/webhook', async (req, res) => {
  try {
    const entry = req.body.entry?.[0];
    const changes = entry?.changes?.[0];
    const mensaje = changes?.value?.messages?.[0];

    if (!mensaje || mensaje.type !== 'text') {
      return res.sendStatus(200);
    }

    const telefono = mensaje.from;
    const texto = mensaje.text.body;

    console.log(`📩 Mensaje de ${telefono}: ${texto}`);

    const respuesta = await obtenerRespuesta(telefono, texto);
    await enviarMensaje(telefono, respuesta);

    console.log(`✅ Respuesta enviada a ${telefono}`);
    res.sendStatus(200);

  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    res.sendStatus(500);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Bot corriendo en puerto ${PORT}`);
});
