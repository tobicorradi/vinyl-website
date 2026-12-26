import { snapshotEnabled } from "../../lib/snapshot";
import { login } from "../actions";
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <main className="login">
      <form action={login} className="grid gap-5">
        <h1>33⅓</h1>
        <h2>Ingresá a tu colección</h2>
        {!snapshotEnabled() && (
          <label>
            Correo electrónico
            <input type="email" name="email" required autoComplete="email" />
          </label>
        )}
        <label>
          Contraseña
          <input
            type="password"
            name="password"
            required
            autoComplete="current-password"
          />
        </label>
        {(await searchParams).error && (
          <p role="alert">No pudimos iniciar sesión. Revisá tus datos.</p>
        )}
        <button className="primary">Ingresar</button>
      </form>
    </main>
  );
}
