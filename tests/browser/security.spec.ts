import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("the app and local artwork carry security headers", async ({ request }) => {
  for (const path of ["/", "/maps/mirage.svg", "/icon.svg"]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    const headers = response.headers();
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["content-security-policy"]).toContain("object-src 'none'");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("no-referrer");
    expect(headers["x-powered-by"]).toBeUndefined();
  }
});

test("reimporting an exported ID keeps the original and renders names as text", async ({ page }) => {
  await page.goto("/");
  const save = async () => {
    await page.getByRole("button", { name: "Save tactic" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Save tactic" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  };
  await save();
  await page.getByRole("button", { name: "Export", exact: true }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: /Tactic file/ }).click();
  const file = await download;
  const original = JSON.parse(await readFile(await file.path(), "utf8"));
  const name = "A & B <practice>";
  const copy = { ...original, tactic: { ...original.tactic, name } };
  await page.locator('input[type="file"]').setInputFiles({
    name: "practice.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(copy)),
  });
  await expect(page.locator("h1")).toHaveText(name);
  await expect(page.locator("h1 *")).toHaveCount(0);
  await save();
  await page.reload();
  await expect(page.locator("h1")).toHaveText(name);
  await page.getByRole("button", { name: "Tactics", exact: true }).click();
  await expect(page.getByRole("button", { name: "Delete " + original.tactic.name, exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Delete " + name, exact: true })).toBeVisible();
});
