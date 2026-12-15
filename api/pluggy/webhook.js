/**
 * POST /api/pluggy/webhook
 * Recebe eventos assíncronos da Pluggy de forma idempotente.
 * Estrutura inicial pronta para implementação completa da Frente 2.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  try {
    const configuredSecret = process.env.PLUGGY_WEBHOOK_SECRET;
    const receivedSecret = req.headers['x-pluggy-webhook-secret'];

    if (configuredSecret && receivedSecret !== configuredSecret) {
      return res.status(401).json({ error: 'Assinatura de webhook inválida.' });
    }

    const event = req.body || {};

    return res.status(200).json({
      received: true,
      event: event.event || null,
      itemId: event.itemId || null,
    });
  } catch (error) {
    console.error('[pluggy/webhook]', error);
    return res.status(500).json({ error: error.message || 'Erro interno no servidor.' });
  }
}
