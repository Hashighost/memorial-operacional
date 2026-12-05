import { test, expect } from "@playwright/test";

test.use({ baseURL: "http://localhost:3000" });

test.describe("Memorial Operacional - rotas principais", () => {
  test("redireciona para login quando não autenticado", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/.*\/login/);
    await expect(page.locator("h1")).toContainText("Memorial");
  });

  test("página de login renderiza corretamente", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator('input[name="username"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator("button[type=submit]")).toBeVisible();
  });

  test("dashboard admin acessível após login (placeholder)", async ({ page }) => {
    // Não testamos login real aqui (precisaria de seed no DB),
    // apenas verificamos que a rota existe e redireciona para login sem sessão
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/.*\/login/);
  });

  test("operador acessível após login (placeholder)", async ({ page }) => {
    await page.goto("/operador");
    await expect(page).toHaveURL(/.*\/login/);
  });

  test("ocorrências acessível após login (placeholder)", async ({ page }) => {
    await page.goto("/operador/ocorrencias");
    await expect(page).toHaveURL(/.*\/login/);
  });

  test("histórico acessível após login (placeholder)", async ({ page }) => {
    await page.goto("/operador/historico");
    await expect(page).toHaveURL(/.*\/login/);
  });

  test("manifest.json é servido", async ({ page }) => {
    const response = await page.request.get("/manifest.json");
    expect(response.status()).toBe(200);
    const json = await response.json();
    expect(json.name).toContain("Memorial");
    expect(json.display).toBe("standalone");
  });

  test("service worker é servido", async ({ page }) => {
    const response = await page.request.get("/sw.js");
    expect(response.status()).toBe(200);
  });
});
