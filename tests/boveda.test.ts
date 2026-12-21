import { describe, it, expect, beforeEach } from "vitest";
import { Keypair } from "@stellar/stellar-sdk";
import { cifrar, descifrar, validarSobre, problemaContrasena, ITERACIONES } from "../lib/boveda";
import {
  guardarProtegida, protegerAnterior, desbloquear, bloquear, claveParaFirmar, estadoLlavero,
  CLAVE_ANTERIOR, CLAVE_PROTEGIDA, type Almacen,
} from "../lib/llavero";

const CONTRASENA = "mi mata de café florece";
const memoria = (): Almacen & { datos: Map<string, string> } => {
  const datos = new Map<string, string>();
  return { datos, getItem: (k) => datos.get(k) ?? null, setItem: (k, v) => void datos.set(k, v), removeItem: (k) => void datos.delete(k) };
};

describe("boveda: cifrado de la clave", () => {
  const kp = Keypair.random();

  it("cifra con AES-GCM y PBKDF2 de 600 000 iteraciones, sin la clave ni la contraseña en claro", async () => {
    const s = await cifrar(kp.secret(), kp.publicKey(), CONTRASENA);
    const json = JSON.stringify(s);
    expect(s.kdf.iteraciones).toBe(ITERACIONES);
    expect(s.cifrado.nombre).toBe("AES-GCM");
    expect(json).not.toContain(kp.secret());
    expect(json).not.toContain(CONTRASENA);
    expect(await descifrar(s, CONTRASENA)).toBe(kp.secret());
  });

  it("una contraseña incorrecta no abre", async () => {
    const s = await cifrar(kp.secret(), kp.publicKey(), CONTRASENA);
    await expect(descifrar(s, "otra frase cualquiera")).rejects.toThrow(/no es correcta/);
  });

  it("un respaldo alterado se rechaza (datos, dirección o red)", async () => {
    const s = await cifrar(kp.secret(), kp.publicKey(), CONTRASENA);
    const datos = Uint8Array.from(atob(s.cifrado.datos), (c) => c.charCodeAt(0));
    datos[0] ^= 1;
    await expect(descifrar({ ...s, cifrado: { ...s.cifrado, datos: btoa(String.fromCharCode(...datos)) } }, CONTRASENA)).rejects.toThrow();
    await expect(descifrar({ ...s, direccion: Keypair.random().publicKey() }, CONTRASENA)).rejects.toThrow();
    expect(() => validarSobre({ ...s, red: "public" })).toThrow(/Testnet/);
    expect(() => validarSobre({ ...s, kdf: { ...s.kdf, iteraciones: 1000 } })).toThrow();
    expect(() => validarSobre({ hola: 1 })).toThrow(/no es una copia/);
  });

  it("pide contraseñas robustas", () => {
    expect(problemaContrasena("123456")).not.toBeNull();
    expect(problemaContrasena("aaaaaaaaaaaaaa")).not.toBeNull();
    expect(problemaContrasena(CONTRASENA)).toBeNull();
  });
});

describe("llavero: bloqueo, identidad y migración", () => {
  beforeEach(() => bloquear());

  it("una billetera nueva queda solo cifrada; bloqueada no firma; desbloqueada sí", async () => {
    const a = memoria();
    const kp = Keypair.random();
    await guardarProtegida(kp.secret(), CONTRASENA, { a });
    expect([...a.datos.values()].join()).not.toContain(kp.secret());
    bloquear();
    await expect(claveParaFirmar(kp.publicKey(), a)).rejects.toThrow(/bloqueada/);
    await expect(desbloquear("frase equivocada x", a)).rejects.toThrow();
    await desbloquear(CONTRASENA, a);
    expect(await claveParaFirmar(kp.publicKey(), a)).toBe(kp.secret());
  });

  it("no entrega la clave para otra billetera distinta de la elegida", async () => {
    const a = memoria();
    const kp = Keypair.random();
    await guardarProtegida(kp.secret(), CONTRASENA, { a });
    await expect(claveParaFirmar(Keypair.random().publicKey(), a)).rejects.toThrow(/otra billetera/);
  });

  it("migra la billetera anterior sin perder acceso y solo borra el texto plano al final", async () => {
    const a = memoria();
    const kp = Keypair.random();
    a.setItem(CLAVE_ANTERIOR, JSON.stringify({ direccion: kp.publicKey(), clave: kp.secret() }));
    expect(estadoLlavero(a)).toEqual({ tipo: "sin-proteger", direccion: kp.publicKey() });
    expect(await claveParaFirmar(kp.publicKey(), a)).toBe(kp.secret()); // sigue funcionando antes de migrar
    await expect(protegerAnterior("corta", a)).rejects.toThrow();
    expect(a.getItem(CLAVE_ANTERIOR)).not.toBeNull(); // un fallo no borra nada
    await protegerAnterior(CONTRASENA, a);
    expect(a.getItem(CLAVE_ANTERIOR)).toBeNull();
    expect(a.getItem(CLAVE_PROTEGIDA)).not.toContain(kp.secret());
    bloquear();
    await desbloquear(CONTRASENA, a);
    expect(await claveParaFirmar(kp.publicKey(), a)).toBe(kp.secret());
  });

  it("una clave anterior que no corresponde a su dirección no se migra ni se usa", async () => {
    const a = memoria();
    a.setItem(CLAVE_ANTERIOR, JSON.stringify({ direccion: Keypair.random().publicKey(), clave: Keypair.random().secret() }));
    await expect(protegerAnterior(CONTRASENA, a)).rejects.toThrow(/no corresponde/);
    expect(a.getItem(CLAVE_ANTERIOR)).not.toBeNull();
  });

  it("no reemplaza otra billetera guardada sin permiso", async () => {
    const a = memoria();
    await guardarProtegida(Keypair.random().secret(), CONTRASENA, { a });
    await expect(guardarProtegida(Keypair.random().secret(), CONTRASENA, { a })).rejects.toThrow(/otra billetera/);
  });
});
