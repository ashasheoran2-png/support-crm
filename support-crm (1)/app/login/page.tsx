import { signIn } from './actions';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main style={{ maxWidth: 380, margin: '80px auto', padding: 16 }}>
      <div className="card">
        <div className="logo" style={{ marginBottom: 16 }}>S</div>
        <h1>Sign in</h1>
        <p className="muted" style={{ marginBottom: 16 }}>Staze Support · agents and admins</p>
        <form action={signIn} className="stack">
          <label className="field">Work email<input name="email" type="email" required /></label>
          <label className="field">Password<input name="password" type="password" required /></label>
          <button type="submit" className="btn lg">Sign in</button>
          {error && <p className="error">{decodeURIComponent(error)}</p>}
        </form>
        <p className="muted" style={{ marginTop: 16 }}>Accounts are invite-only. Ask an admin for access.</p>
      </div>
    </main>
  );
}
