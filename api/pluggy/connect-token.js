import { getAuthenticatedUser } from '../_lib/supabaseAdmin.js';
import { getPluggyApiKey } from '../_lib/pluggy.js';

/**
 * POST /api/pluggy/connect-token
 * Valida o JWT do usuário e solicita um connect_token na API da Pluggy.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return res.status(401).json({ error: 'Não autorizado.' });
    }

    const { apiKey, baseUrl } = await getPluggyApiKey();
    const { itemId } = req.body || {};

    const response = await fetch(`${baseUrl}/connect_token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': apiKey,
      },
      body: JSON.stringify({
        clientUserId: user.id,
        ...(itemId ? { itemId } : {}),
      }),
    });

    if (!response.ok) {
      const details = await response.text();
      return res.status(response.status).json({
        error: 'Erro ao gerar connect_token na Pluggy.',
        details,
      });
    }

    const data = await response.json();
    return res.status(200).json({ accessToken: data.accessToken });
  } catch (error) {
    console.error('[connect-token]', error);
    return res.status(500).json({ error: error.message || 'Erro interno no servidor.' });
  }
}
