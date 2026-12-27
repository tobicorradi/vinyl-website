import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";
import { setTimeout as sleep } from "node:timers/promises";
export async function browserCheck(
  email: string,
  password: string,
  key: string,
) {
  const url = "http://127.0.0.1:3108";
  const server = spawn(
    "node_modules/.bin/next",
    ["start", "-H", "127.0.0.1", "-p", "3108"],
    {
      env: {
        ...process.env,
        SUPABASE_URL: "http://127.0.0.1:54321",
        SUPABASE_PUBLISHABLE_KEY: key,
        METADATA_CONTACT: "",
        DISCOGS_TOKEN: "",
      },
      stdio: "ignore",
    },
  );
  try {
    for (let i = 0; i < 50; i++) {
      if (await fetch(url).catch(() => false)) break;
      await sleep(150);
    }
    const browser = await chromium.launch({ channel: "chrome" });
    try {
      const p = await browser.newPage();
      p.setDefaultTimeout(6000);
      await p.goto(url);
      await p.waitForURL("**/ingresar");
      await p.getByLabel("Correo electrónico").fill(email);
      await p.getByLabel("Contraseña").fill(password);
      await p.getByText("Ingresar", { exact: true }).click();
      await p.locator(".record .entry").click();
      const failSave = async (route: import("@playwright/test").Route) => {
        if (route.request().method() === "POST") await route.abort();
        else await route.continue();
      };
      await p.route("**/disco/*", failSave);
      await p.getByText("Elegir", { exact: true }).click();
      await p.getByText(/No se pudo guardar/).waitFor();
      await p.unroute("**/disco/*", failSave);
      await p.getByText("Elegir", { exact: true }).click();
      await p.getByText("Elegida", { exact: true }).waitFor();
      await p.getByText("Bloquear cambios", { exact: true }).click();
      await p.getByText("Desbloquear", { exact: true }).waitFor();
      await p.reload();
      await p.getByText("Desbloquear", { exact: true }).click();
      await p.getByText("Quitar selección").click();
      await p.getByText("Volver a buscar").click();
      await p.getByText(/No se pudo consultar/).waitFor();
      await p.getByRole("link", { name: "Editar disco" }).click();
      await p.getByLabel("Notas").fill("Una nota editada");
      await p.getByRole("button", { name: "Guardar disco" }).click();
      await p.getByText("Una nota editada", { exact: true }).waitFor();
      await p.getByText("Volver a la colección").click();
      await p.getByRole("link", { name: "Agregar disco" }).click();
      await p.getByLabel("Artista", { exact: true }).fill("Artista de prueba");
      await p.getByLabel("Álbum", { exact: true }).fill("Álbum de prueba");
      await p.getByLabel("Posición en el estante").fill("1");
      await p.getByRole("button", { name: "Guardar disco" }).click();
      await p.getByRole("heading", { name: "Álbum de prueba" }).waitFor();
      await p.getByText("Volver a la colección").click();
      await p.getByRole("link", { name: "Agregar disco" }).click();
      await p.getByLabel("Artista", { exact: true }).fill("Artista de prueba");
      await p.getByLabel("Álbum", { exact: true }).fill("Álbum de prueba");
      await p.getByRole("button", { name: "Guardar disco" }).click();
      await p
        .getByRole("alert")
        .filter({ hasText: "Ya hay un ejemplar" })
        .waitFor();
      await p
        .getByRole("checkbox", { name: "Guardar otro ejemplar de este álbum" })
        .check();
      await p.getByRole("button", { name: "Guardar disco" }).click();
      await p.getByRole("heading", { name: "Álbum de prueba" }).waitFor();
      await p.getByRole("link", { name: "Editar disco" }).click();
      await p.getByLabel("Posición en el estante").fill("2");
      await p.getByRole("button", { name: "Guardar disco" }).click();
      await p.getByText("Estante 002", { exact: true }).waitFor();
      console.log(
        "Edit notes, create at start, duplicate warning, append and move to middle OK",
      );
      await p.getByLabel("Cerrar sesión").click();
      await p.waitForURL("**/ingresar");
      await p.goto(url);
      await p.waitForURL("**/ingresar");
      console.log(
        "Production email login, selection, lock, retry failure and logout OK",
      );
    } finally {
      await browser.close();
    }
  } finally {
    server.kill();
  }
}
