import { describe, it, expect } from "vitest";
import { maximoCambiable, minimoConMargen, enlaceCobro, XLM_RESERVADO, textoParaCompartir } from "../lib/monedas";

describe("monedas", () => {
  it("deja la reserva de XLM para que la cuenta siga activa", () => {
    expect(maximoCambiable("XLM", 10)).toBe(10 - XLM_RESERVADO);
    expect(maximoCambiable("XLM", 2)).toBe(0);
    expect(maximoCambiable("USDC", 5.809)).toBe(5.8);
  });

  it("calcula el mínimo aceptable con 2 % de margen", () => {
    expect(minimoConMargen("100")).toBe("98.0000000");
  });

  it("arma el enlace de cobro SEP-7 con monto opcional", () => {
    const g = "GCKQ4L2GB575PDJRFJ2O3UGYD6LURWBBQB77K6BFAMQZUD5CHVFV4BG6";
    expect(enlaceCobro(g)).toBe(
      `web+stellar:pay?destination=${g}&asset_code=USDC&asset_issuer=GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5`,
    );
    expect(enlaceCobro(g, "5.80")).toContain("&amount=5.80");
  });
});

describe("texto para compartir", () => {
  it("deja el código solo en la última línea", () => {
    const G = "GCKQ4L2GB575PDJRFJ2O3UGYD6LURWBBQB77K6BFAMQZUD5CHVFV4BG6";
    const lineas = textoParaCompartir(G).split("\n");
    expect(lineas).toHaveLength(2);
    expect(lineas[1]).toBe(G);
  });
});
