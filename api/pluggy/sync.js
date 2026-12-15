import { getAuthenticatedUser } from '../_lib/supabaseAdmin.js';

/**
 * POST /api/pluggy/sync
 * Sincroniza um item Pluggy (contas e transações) para o usuário autenticado.
 * Estrutura inicial pronta para implementação completa da Frente 2.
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

    const { itemId } = req.body || {};
    if (!itemId) {
      return res.status(400).json({ error: 'Campo itemId é obrigatório.' });
    }

    return res.status(501).json({
      message: 'Endpoint /api/pluggy/sync estruturado. Implementar busca e upsert de contas/transações.',
      userId: user.id,
      itemId,
    });
  } catch (error) {
    console.error('[pluggy/sync]', error);
    return res.status(500).json({ error: error.message || 'Erro interno no servidor.' });
  }
}
