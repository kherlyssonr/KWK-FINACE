export default function Transactions() {
  return (
    <div className="stack-lg">
      <section className="page-header">
        <div>
          <h1>Extrato</h1>
          <p className="muted">Acompanhe e categorize suas transações financeiras.</p>
        </div>
      </section>

      <section className="card">
        <p className="muted">
          Nenhuma transação sincronizada até o momento. Após conectar uma conta via Open Finance,
          os lançamentos aparecerão aqui com filtros por conta, período e categoria.
        </p>
      </section>
    </div>
  );
}
