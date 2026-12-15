const DEFAULT_PLUGGY_BASE_URL = 'https://api.pluggy.ai';

function getPluggyConfig() {
  const baseUrl = process.env.PLUGGY_BASE_URL || DEFAULT_PLUGGY_BASE_URL;
  const clientId = process.env.PLUGGY_CLIENT_ID;
  const clientSecret = process.env.PLUGGY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('Variáveis PLUGGY_CLIENT_ID e PLUGGY_CLIENT_SECRET são obrigatórias.');
  }

  return { baseUrl, clientId, clientSecret };
}

/**
 * Autentica na API da Pluggy e retorna um apiKey temporário.
 */
export async function getPluggyApiKey() {
  const { baseUrl, clientId, clientSecret } = getPluggyConfig();

  const response = await fetch(`${baseUrl}/auth`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ clientId, clientSecret }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Falha ao autenticar na Pluggy (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  return { apiKey: data.apiKey, baseUrl };
}
