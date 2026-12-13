import { exportTactic } from "./storage";
import type { Tactic } from "./board";
import { frame, fullView } from "@/components/board";

// SVGs decoded as images can't load linked files. Embed our local minimap so
// the downloaded PNG contains the same artwork as the live board.
async function embedMap(scene: SVGSVGElement) {
  const image = scene.querySelector("image");
  if (!image) return;
  const response = await fetch(image.href.baseVal);
  if (!response.ok) throw new Error("Map unavailable");
  const source = await response.text();
  if (!source.trimStart().startsWith("<svg")) throw new Error("Invalid map");
  image.setAttribute("href", "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source));
}

function download(file: Blob, name: string) {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export async function exportBoard(format: "png" | "json", tactic: Tactic, svg: SVGSVGElement) {
  const name = tactic.name.replace(/[^\p{L}\p{N}_-]+/gu, "-") + "." + format;
  if (format === "json") {
    download(new Blob([exportTactic(tactic)], { type: "application/json" }), name);
    return;
  }

  // Reuse the same vector drawing, without the editor's viewport or selection rings.
  const scene = svg.cloneNode(true) as SVGSVGElement;
  scene.querySelectorAll("[data-editor]").forEach(node => node.remove());
  await embedMap(scene);
  scene.setAttribute("viewBox", fullView);
  scene.setAttribute("width", String(frame.width * 2));
  scene.setAttribute("height", String(frame.height * 2));
  const xml = new XMLSerializer().serializeToString(scene);
  const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml" }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("No 2D context");
    ctx.fillStyle = "#111418";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0);
    const png = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png"));
    if (!png) throw new Error("PNG encoding failed");
    download(png, name);
  } finally { URL.revokeObjectURL(url); }
}
