import { useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js';

export default function Login() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  async function handleSubmit(event) {
    event.preventDefault();
    setFeedback({ type: '', text: '' });

    if (!isSupabaseConfigured || !supabase) {
      setFeedback({
        type: 'error',
        text: 'Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env.',
      });
      return;
    }

    setSubmitting(true);
    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
          },
        });
        if (error) throw error;
        setFeedback({
          type: 'success',
          text: 'Cadastro realizado! Verifique seu e-mail caso a confirmação esteja ativa.',
        });
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.message || 'Não foi possível autenticar.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="centered-screen">
      <section className="card auth-card">
        <header className="auth-header">
          <h1>KWK FINACE</h1>
          <p className="muted">
            {isSignUp
              ? 'Crie sua conta para centralizar suas finanças.'
              : 'Acesse sua conta para acompanhar saldos e extratos.'}
          </p>
        </header>

        {!isSupabaseConfigured && (
          <div className="alert alert-warning">
            Variáveis do Supabase não configuradas. Copie <code>.env.example</code> para{' '}
            <code>.env</code> para habilitar login e cadastro.
          </div>
        )}

        {feedback.text && (
          <div className={`alert ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            {feedback.text}
          </div>
        )}

        <form className="stack" onSubmit={handleSubmit}>
          {isSignUp && (
            <label className="field">
              <span>Nome completo</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Seu nome"
                required
              />
            </label>
          )}

          <label className="field">
            <span>E-mail</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@exemplo.com"
              required
            />
          </label>

          <label className="field">
            <span>Senha</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              minLength={6}
              required
            />
          </label>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Aguarde...' : isSignUp ? 'Criar conta' : 'Entrar'}
          </button>
        </form>

        <button
          type="button"
          className="btn-link"
          onClick={() => {
            setIsSignUp((prev) => !prev);
            setFeedback({ type: '', text: '' });
          }}
        >
          {isSignUp ? 'Já tem uma conta? Fazer login' : 'Não tem conta? Cadastre-se'}
        </button>
      </section>
    </div>
  );
}
