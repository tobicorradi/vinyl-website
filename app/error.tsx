"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main>
      <h2>No pudimos cargar la colección.</h2>
      <button onClick={reset}>Volvé a intentar</button>
    </main>
  );
}
