import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

function button(page: Page, name: string) {
  if (["Route", "Arrow", "Smoke"].includes(name)) {
    return page.getByRole("group", { name: "Board tools" }).getByRole("button", { name, exact: true });
  }
  return page.getByRole("button", { name, exact: true });
}

async function point(page: Page, x: number, y: number) {
  return page.locator("svg.board").evaluate((node, at) => {
    const p = new DOMPoint(...at).matrixTransform((node as SVGSVGElement).getScreenCTM()!);
    return { x: p.x, y: p.y };
  }, [x, y]);
}

async function drag(page: Page, x: number, y: number, dx: number, dy: number) {
  const from = await point(page, x, y);
  const to = await point(page, x + dx, y + dy);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 15 });
  await page.mouse.up();
}

async function exportFile(page: Page, type: "JSON" | "PNG") {
  await button(page, "Export").click();
  const download = page.waitForEvent("download");
  await page.getByRole("dialog").getByRole("button", { name: new RegExp(type) }).click();
  return (await download).path();
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "A Site Split" })).toBeVisible();
});

test("place, move and delete a player, undo, save, reopen and import JSON", async ({ page }) => {
  await button(page, "T player").click();
  const p = await point(page, 180, 501);
  await page.mouse.click(p.x, p.y);
  const player = button(page, "T 4 · Player 4");
  await expect(player).toBeVisible();
  await drag(page, 180, 501, 55, 55);
  const moved = await player.getAttribute("transform");
  expect(moved).toMatch(/translate\(23[456] 55[567]\)/);
  await page.keyboard.press("Delete");
  await expect(player).toHaveCount(0);
  await button(page, "Undo").click();
  await expect(player).toHaveAttribute("transform", moved!);
  await button(page, "Redo").click();
  await expect(player).toHaveCount(0);
  await page.keyboard.press("Control+z");
  await page.setViewportSize({ width: 1010, height: 720 });
  await expect(player).toHaveAttribute("transform", moved!);
  await button(page, "Save tactic").click();
  await page.getByLabel("Tactic name").fill("Test split");
  await page.getByRole("dialog").getByRole("button", { name: "Save tactic" }).click();
  await expect(page.getByRole("status")).toContainText("saved");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Test split" })).toBeVisible();
  await expect(player).toHaveAttribute("transform", moved!);
  const file = await exportFile(page, "JSON");
  await button(page, "Tactics").click();
  await page.getByRole("button", { name: /^B Site Hold/ }).click();
  await expect(player).toHaveCount(0);
  await page.locator('input[type="file"]').setInputFiles(file);
  await expect(player).toHaveAttribute("transform", moved!);
  await expect(page.getByRole("status")).toContainText("imported");
  await button(page, "Tactics").click();
  await page.getByRole("button", { name: /^Mid Control/ }).click();
  await expect(page.getByRole("dialog")).toContainText("Discard changes?");
  await page.keyboard.press("Escape");
  await expect(player).toBeVisible();
  await page.locator('input[type="file"]').setInputFiles({
    name: "bad.json", mimeType: "application/json", buffer: Buffer.from('{"version":1,"tactic":{}}'),
  });
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText("Invalid tactic");
  await page.keyboard.press("Escape");
  await expect(player).toBeAttached();
});

test("draw, reset, undo and export the complete unzoomed image", async ({ page }, testInfo) => {
  await button(page, "Route").click();
  await drag(page, 190, 476, 44, -80);
  await expect(page.getByRole("button", { name: "Route", exact: true, pressed: true })).toHaveCount(1);
  await button(page, "Arrow").click();
  await drag(page, 323, 633, -135, -27);
  await button(page, "Reset board").click();
  await page.getByRole("dialog").getByRole("button", { name: "Reset board" }).click();
  await expect(button(page, "T 1 · Entry")).toHaveCount(0);
  await button(page, "Undo").click();
  await expect(button(page, "T 1 · Entry")).toBeVisible();
  await button(page, "Zoom in").click();
  await button(page, "Zoom in").click();
  const file = await exportFile(page, "PNG");
  const png = await readFile(file);
  await testInfo.attach("Board PNG", { body: png, contentType: "image/png" });
  const result = await page.evaluate(async b64 => {
    const image = new Image();
    image.src = "data:image/png;base64," + b64;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image, 0, 0);
    function pixel(x: number, y: number) {
      return [...ctx.getImageData((x + 62) * 2, (y + 62) * 2, 1, 1).data].slice(0, 3);
    }
    return {
      size: [image.width, image.height], ct: pixel(845, 138), t: pixel(816, 501),
      background: pixel(0, 0), west: pixel(100, 220), east: pixel(908, 178),
      arrow: pixel(255, 619),
    };
  }, png.toString("base64"));
  expect(result.size).toEqual([2248, 1848]);
  expect(result.ct[2]).toBeGreaterThan(220);
  expect(result.t[0]).toBeGreaterThan(230);
  expect(result.west).not.toEqual(result.background);
  expect(result.east).not.toEqual(result.background);
  expect(result.arrow[0]).toBeGreaterThan(210);
});

test("keyboard placement, player editing, duplication and confirmed deletion", async ({ page }) => {
  await button(page, "New tactic").click();
  await expect(page.getByLabel("Tactic name")).toBeFocused();
  await page.getByLabel("Tactic name").fill("Rotation");
  await button(page, "Create tactic").click();
  await page.keyboard.press("c");
  await page.locator("svg.board").focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowRight");
  await button(page, "Edit player").click();
  await page.getByLabel("Name", { exact: true }).fill("Captain");
  await button(page, "Apply").click();
  await expect(button(page, "CT 1 · Captain")).toHaveAttribute("transform", "translate(503 400)");
  await page.keyboard.press("Control+s");
  await page.getByRole("dialog").getByRole("button", { name: "Save tactic" }).click();
  await button(page, "Tactics").click();
  await button(page, "Duplicate Rotation").click();
  await button(page, "Save copy").click();
  await expect(page.getByRole("heading", { name: "Rotation (copy)" })).toBeVisible();
  await button(page, "Tactics").click();
  await button(page, "Delete Rotation (copy)").click();
  await button(page, "Delete tactic").click();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Rotation", exact: true })).toBeVisible();
  await expect(button(page, "CT 1 · Captain")).toBeVisible();
});

test("small screens keep tools, panel and dialogs reachable", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const name of ["Select", "T player", "Smoke", "Erase", "Save tactic", "Export", "Keyboard shortcuts"]) {
    await expect(button(page, name)).toBeInViewport();
  }
  await button(page, "Toggle sidebar").click();
  await button(page, "New tactic").click();
  await page.keyboard.press("Escape");
  await expect(button(page, "New tactic")).toBeFocused();
  await button(page, "Close sidebar").click();
  await button(page, "Smoke").click();
  const pos = await point(page, 300, 450);
  await page.mouse.click(pos.x, pos.y);
  await expect(button(page, "Delete element")).toBeInViewport();
  await page.setViewportSize({ width: 820, height: 390 });
  await button(page, "Keyboard shortcuts").click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("a failed local save keeps the draft available for export", async ({ page }) => {
  await button(page, "New tactic").click();
  await page.getByLabel("Tactic name").fill("Unsaved work");
  await button(page, "Create tactic").click();
  await page.evaluate(() => localStorage.setItem("cs2-stratboard.library", "unreadable"));
  await button(page, "Save tactic").click();
  await page.getByRole("dialog").getByRole("button", { name: "Save tactic" }).click();
  await expect(page.getByRole("dialog")).toContainText("damaged");
  await page.keyboard.press("Escape");
  const file = await exportFile(page, "JSON");
  expect(JSON.parse(await readFile(file, "utf8")).tactic.name).toBe("Unsaved work");
  expect(await page.evaluate(() => localStorage.getItem("cs2-stratboard.library"))).toBe("unreadable");
});

test("tap near a small marker, then move utility and erase a path", async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 390, height: 844 } });
  await page.goto("/");
  await expect(button(page, "T 1 · Entry")).toBeVisible();
  const p = await point(page, 827, 501);
  await page.touchscreen.tap(p.x + 14, p.y);
  await expect(button(page, "Edit player")).toBeVisible();
  await drag(page, 499, 307, -30, 50);
  await expect(page.locator("svg.board").getByRole("button", { name: "Molotov" }))
    .toHaveAttribute("transform", /translate\(46[89] 35[67]\)/);
  await button(page, "Erase").tap();
  const route = await point(page, 827, 420);
  await page.touchscreen.tap(route.x, route.y);
  await expect(page.locator("svg.board").getByRole("button", { name: "Route" })).toHaveCount(3);
  await page.close();
});
