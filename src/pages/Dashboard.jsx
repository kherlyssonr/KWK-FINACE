export default function Dashboard() {
  return (
    <div className="stack-lg">
      <section className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">Visão consolidada das suas contas e movimentações do mês.</p>
        </div>
        <button type="button" className="btn btn-primary" disabled>
          Conectar banco (Pluggy)
        </button>
      </section>

      <section className="summary-grid">
        <article className="card">
          <span className="muted">Saldo total</span>
          <strong className="metric">R$ 0,00</strong>
        </article>
        <article className="card">
          <span className="muted">Entradas (mês)</span>
          <strong className="metric metric-in">R$ 0,00</strong>
        </article>
        <article className="card">
          <span className="muted">Saídas (mês)</span>
          <strong className="metric metric-out">R$ 0,00</strong>
        </article>
      </section>

      <section className="card">
        <h2>Instituições conectadas</h2>
        <p className="muted">
          Nenhuma instituição conectada ainda. A integração com o widget Pluggy Connect será
          habilitada aqui.
        </p>
      </section>
    </div>
  );
}
