import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import manifest from "../app/manifest";

describe("PWA", () => {
  it("el manifiesto permite instalarla: nombre, inicio, modo app e iconos 192 y 512", () => {
    const m = manifest();
    expect(m.short_name).toBe("Mi Plata");
    expect(m.start_url).toBe("/");
    expect(m.display).toBe("standalone");
    const tamanos = (m.icons ?? []).map((i) => i.sizes);
    expect(tamanos).toContain("192x192");
    expect(tamanos).toContain("512x512");
  });

  it("el service worker no guarda nada de /api ni datos financieros", () => {
    const sw = readFileSync("public/sw.js", "utf8");
    const codigo = sw.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
    expect(codigo).not.toMatch(/\/api/);
    expect(codigo).not.toMatch(/cache\.put|localStorage/);
    expect(codigo).toMatch(/mode !== "navigate"/); // solo intercepta páginas
  });
});
