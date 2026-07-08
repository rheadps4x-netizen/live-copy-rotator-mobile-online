import { expect, test } from "@playwright/test";

test("gera fala, exibe no teleprompter, salva histórico e copia", async ({
  context,
  page
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByRole("button", { name: "Gerar próxima fala" }).click();

  const teleprompter = page.locator(".whitespace-pre-wrap");
  await expect(teleprompter).not.toContainText("Clique em Gerar");
  await expect(teleprompter).toContainText("carrinho", { ignoreCase: true });

  await expect(page.getByRole("button", { name: /carrinho/i }).first()).toBeVisible();
  await expect(page.getByText("Textos gerados").locator("..").getByText(/[1-9]\d*/)).toBeVisible();

  const stored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("live-copy-rotator-state-v2") || "null")
  );
  expect(stored.history.length).toBeGreaterThanOrEqual(1);
  expect(stored.currentBlock.length).toBeGreaterThan(120);
  expect(stored.currentBlock).not.toMatch(/^(BLOCO|PARTE|ROTEIRO|COPY)\b/i);

  await page.reload();
  await expect(page.locator(".whitespace-pre-wrap")).not.toContainText("Clique em Gerar");
  await expect(page.locator(".whitespace-pre-wrap")).toContainText("carrinho", { ignoreCase: true });

  await page.getByRole("button", { name: "Copiar texto" }).click();
  await expect(page.getByText("Texto copiado para a área de transferência.")).toBeVisible();
});

test("modo automático inicia, mostra contador e para", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Intervalo automático em segundos").fill("5");
  await page.getByRole("button", { name: "Iniciar modo automático" }).click();

  await expect(page.getByText(/Modo automático ligado/)).toBeVisible();
  await expect(page.getByText(/Próxima fala em \d+ segundos/)).toBeVisible();
  await expect(page.locator(".whitespace-pre-wrap")).not.toContainText("Clique em Gerar");

  await page.waitForTimeout(1300);
  await expect(page.getByText(/Próxima fala em [1-4] segundos/)).toBeVisible();

  await page.getByRole("button", { name: "Parar modo automático" }).click();
  await expect(page.getByRole("button", { name: "Iniciar modo automático" })).toBeVisible();
});

test("narração fica manual e lê apenas texto atual", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Narração" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Parar leitura" })).toBeVisible();
  await expect(page.getByLabel("Voz")).toBeVisible();
  await expect(page.getByLabel("Velocidade")).toHaveValue("1");
  await expect(page.getByLabel("Tom/pitch")).toHaveValue("1");
  await expect(page.getByLabel("Volume")).toHaveValue("1");

  await page.getByRole("button", { name: "Gerar próxima fala" }).click();
  await expect(page.getByRole("button", { name: "Ler texto atual" })).toBeEnabled();
});

test("anti-repetição sinaliza bloqueio após várias gerações", async ({ page }) => {
  await page.goto("/");

  for (let index = 0; index < 8; index += 1) {
    await page.getByRole("button", { name: "Gerar próxima fala" }).click();
  }

  await expect(page.getByText(/Anti-repetição bloqueou/).first()).toBeVisible();
});

test("exporta histórico em txt", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Gerar próxima fala" }).click();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exportar .txt" }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBe("live-copy-rotator-historico.txt");
  const exportedText = await download.createReadStream().then(
    (stream) =>
      new Promise<string>((resolve, reject) => {
        const chunks: Buffer[] = [];
        stream.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
        stream.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
        stream.on("error", reject);
      })
  );
  expect(exportedText).not.toMatch(/^(BLOCO|PARTE|ROTEIRO|COPY)\b/im);
});

test("layout mobile não cria overflow horizontal", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Gerar próxima fala" }).click();

  const hasOverflow = await page.evaluate(() => document.body.scrollWidth > window.innerWidth + 4);
  expect(hasOverflow).toBe(false);
});
