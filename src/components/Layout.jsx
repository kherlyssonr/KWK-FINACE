import { NavLink, Outlet } from 'react-router-dom';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js';

export default function Layout({ session }) {
  async function handleSignOut() {
    if (!isSupabaseConfigured || !supabase) return;
    await supabase.auth.signOut();
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-dot" aria-hidden="true" />
          <strong>KWK FINACE</strong>
        </div>

        <nav className="nav-links" aria-label="Navegação principal">
          <NavLink
            to="/dashboard"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/transactions"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Extrato
          </NavLink>
        </nav>

        <div className="user-actions">
          <span className="user-email">{session?.user?.email}</span>
          <button type="button" className="btn btn-secondary" onClick={handleSignOut}>
            Sair
          </button>
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
