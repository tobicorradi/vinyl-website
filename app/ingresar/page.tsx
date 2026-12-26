import { snapshotEnabled, snapshotReady } from "../../lib/snapshot";
import { login } from "../actions";
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  if (snapshotEnabled() && !snapshotReady())
    return (
      <main className="login">
        <p role="alert">Falta configurar el acceso privado en Vercel.</p>
      </main>
    );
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
        {error && (
          <p role="alert">
            {error === "limit"
              ? "Demasiados intentos. Esperá un minuto y volvé a intentar."
              : "No pudimos iniciar sesión. Revisá tus datos."}
          </p>
        )}
        <button className="primary">Ingresar</button>
      </form>
    </main>
  );
}
