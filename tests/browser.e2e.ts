import { expect, test } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".record")).toHaveCount(146);
  await page.waitForLoadState("networkidle");
});
test("physical positions, printed title, list persistence and return", async ({
  page,
}) => {
  const search = page.getByLabel("Buscar", { exact: true });
  await expect(page.locator(".record").first()).toContainText("001");
  await expect(page.locator(".record").last()).toContainText("146");
  const printed = await page
    .locator(".record")
    .nth(96)
    .locator(".title")
    .evaluate((e) => e.firstChild?.textContent);
  await search.fill(printed!);
  await expect(page.locator(".record")).toHaveCount(1);
  await expect(page.locator(".position")).toHaveText("097");
  await page.getByRole("button", { name: "Lista" }).click();
  await page.getByLabel("Ordenar por").selectOption("Título");
  await page.reload();
  await expect(page.locator(".listing .position")).toHaveText("097");
  await page.locator(".record a").first().click();
  await expect(page.locator("h1")).toHaveText(printed!);
  await expect(page.locator(".neighbor").last()).toContainText("098");
  await page.getByText("Volver a la colección").click();
  await expect(search).toHaveValue(printed!);
  await expect(page.locator(".record a").first()).toBeFocused();
  await search.fill("zzzzzzzzzzz");
  await expect(page.locator(".empty")).toBeVisible();
  await page.locator(".empty button").click();
  await expect(page.locator(".record")).toHaveCount(146);
});
test("filter, slider, theme, browser back and scroll", async ({ page }) => {
  await page.getByRole("button", { name: "Filtros" }).click();
  await page.getByLabel("Datos faltantes").selectOption("Sin año");
  await page.getByText("Ver resultados (1)").click();
  await expect(page.locator(".position")).toHaveText("015");
  await page.getByText("Limpiar", { exact: true }).click();
  await expect(page.locator(".shell.light")).toBeVisible();
  await page.getByRole("button", { name: "Modo oscuro" }).click();
  await page.getByLabel("Tamaño de tapas").press("End");
  const target = page.locator(".record").nth(103).locator("a").first();
  await target.click();
  await expect(page.locator(".tag")).toContainText("104");
  await expect(page.locator(".neighbor").first()).toContainText("103");
  await expect(page.locator(".neighbor").last()).toContainText("105");
  await page.goBack();
  await expect(page.getByRole("button", { name: "Modo claro" })).toBeVisible();
  await expect(target).toBeInViewport();
  await expect(page.getByLabel("Tamaño de tapas")).toHaveValue("290");
});
for (const width of [390, 820, 1440, 3840])
  test("responsive " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 3840 ? 1080 : 844 });
    const overflow = () =>
      page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    expect(await overflow()).toBeFalsy();
    const n = await page
      .locator(".shelves")
      .evaluate(
        (e) => getComputedStyle(e).gridTemplateColumns.split(" ").length,
      );
    expect(n).toBe(
      width === 390 ? 2 : width === 820 ? 3 : width === 1440 ? 5 : 15,
    );
    if (width === 390) {
      await page.getByText("Filtros").click();
      await page
        .getByRole("dialog")
        .getByLabel("Ordenar por")
        .selectOption("Artista");
      await page.getByText(/Ver resultados/).click();
    }
    await page.getByRole("button", { name: "Lista" }).click();
    expect(await overflow()).toBeFalsy();
    await page.locator(".record").last().locator("a").first().click();
    await expect(page.locator(".tag")).toBeVisible();
    expect(await overflow()).toBeFalsy();
  });
