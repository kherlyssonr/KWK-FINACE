import { Navigate, Outlet } from 'react-router-dom';

export default function ProtectedRoute({ session, loading }) {
  if (loading) {
    return (
      <div className="centered-screen">
        <p className="muted">Carregando sessão...</p>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
