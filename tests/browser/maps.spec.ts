import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { maps } from "../../lib/maps";

async function choose(page: Page, name: string) {
  await page.getByTitle("Choose map").click();
  await page.getByRole("dialog").getByRole("button", { name, exact: true }).click();
}

async function download(page: Page, type: "PNG" | "JSON") {
  await page.getByRole("button", { name: "Export", exact: true }).click();
  const result = page.waitForEvent("download");
  await page.getByRole("dialog").getByRole("button", { name: new RegExp(type) }).click();
  return (await result).path();
}

test("all matchmaking boards export visible, distinct map geometry", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto("/");
  const images = new Set<string>();
  for (const [id, map] of Object.entries(maps)) {
    if (id === "foundry") continue;
    await choose(page, map.name);
    await expect(page.getByTitle("Choose map")).toHaveText(map.name);
    await expect(page.getByRole("heading", { name: map.name + " plan" })).toBeVisible();
    const png = await readFile(await download(page, "PNG"));
    // A PNG containing only the text overlays would still be a valid download.
    // Sample the rendered floor, excluding the credit in the bottom margin.
    const { visible, signature } = await page.evaluate(async data => {
      const image = new Image();
      image.src = "data:image/png;base64," + data;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = 100;
      canvas.height = 80;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(image, 124, 124, 2000, 1600, 0, 0, 100, 80);
      const pixels = ctx.getImageData(0, 0, 100, 80).data;
      const floor = Array.from({ length: 8000 }, (_, i) => Number(pixels[4 * i + 1] > 34));
      return { visible: floor.reduce((a, b) => a + b, 0), signature: floor.join("") };
    }, png.toString("base64"));
    expect(visible, map.name).toBeGreaterThan(700);
    expect(images.has(signature), map.name).toBe(false);
    images.add(signature);
  }
  expect(images.size).toBe(14);
});

test("cancel a map change, save a new board, reload and import on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await choose(page, "Mirage");
  await page.keyboard.press("t");
  await page.locator("svg.board").press("Enter");
  await choose(page, "Nuke · Lower");
  await expect(page.getByRole("dialog")).toContainText("Discard changes?");
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByTitle("Choose map")).toHaveText("Mirage");
  await expect(page.getByRole("button", { name: "T 1 · Player 1" })).toBeVisible();
  await page.getByRole("button", { name: "Save tactic" }).click();
  await page.getByLabel("Tactic name").fill("Test Mirage");
  await page.getByRole("dialog").getByRole("button", { name: "Save tactic" }).click();
  await page.reload();
  await expect(page.getByTitle("Choose map")).toHaveText("Mirage");
  const file = await download(page, "JSON");
  await choose(page, "Nuke · Lower");
  await expect(page.getByTitle("Choose map")).toHaveText("Nuke · Lower");
  await expect(page.getByRole("button", { name: "T 1 · Player 1" })).toHaveCount(0);
  await page.locator('input[type="file"]').setInputFiles(file);
  await expect(page.getByTitle("Choose map")).toHaveText("Mirage");
  await expect(page.getByRole("button", { name: "T 1 · Player 1" })).toBeVisible();
});

test("change an existing tactic's map without losing markers, then undo", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit tactic" }).click();
  await page.getByRole("combobox", { name: "Map" }).selectOption({ label: "Nuke · Upper" });
  await expect(page.getByRole("dialog")).toContainText("keep their positions");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByTitle("Choose map")).toHaveText("Nuke · Upper");
  await expect(page.getByRole("button", { name: "T 1 · Entry" })).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByTitle("Choose map")).toHaveText("Foundry");
});
