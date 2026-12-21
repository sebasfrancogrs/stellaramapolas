"use client";
import { useState } from "react";
import { Guia } from "./Guia";
import { acortarDireccion } from "@/lib/billeteras";
import { abrirRespaldo, crearCopia, estadoLlavero, guardarProtegida } from "@/lib/llavero";

/** Crear una copia de seguridad cifrada para guardarla fuera del celular. */
export function CrearCopia() {
  const [c, setC] = useState("");
  const [error, setError] = useState("");
  const [lista, setLista] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function crear() {
    setOcupado(true); setError("");
    try {
      const { nombre, contenido } = await crearCopia(c);
      const url = URL.createObjectURL(new Blob([contenido], { type: "application/json" }));
      const enlace = document.createElement("a");
      enlace.href = url; enlace.download = nombre;
      enlace.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setLista(nombre); setC("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo crear la copia.");
    }
    setOcupado(false);
  }

  return (
    <>
      <Guia>
        <p>La copia de seguridad es un <strong>archivo cifrado</strong> con tu billetera de prueba. Si cambias, pierdes o te roban el celular, con ella la recuperas en otro.</p>
        <p>Necesitas <strong>las dos cosas</strong>: el archivo y tu contraseña. Guarda el archivo fuera del celular (por ejemplo, en tu cuenta de Google Drive o en una memoria USB) y la contraseña aparte, en papel.</p>
        <p>No mandes la copia ni la contraseña por WhatsApp ni por correo, y nunca a alguien que te la pida.</p>
      </Guia>
      <label className="chico" htmlFor="c-copia">Escribe tu contraseña para comprobar que la recuerdas</label>
      <input id="c-copia" type="password" value={c} onChange={(e) => setC(e.target.value)} autoComplete="current-password" />
      {error && <p className="error">{error}</p>}
      {lista && <p className="nota">✅ Copia descargada: <strong>{lista}</strong>. Búscala en «Descargas» y guárdala fuera del celular.</p>}
      <button className="boton" onClick={crear} disabled={ocupado || !c}>{ocupado ? "Comprobando…" : "💾 Crear una copia de seguridad"}</button>
    </>
  );
}

type Encontrada = { direccion: string; secreto: string; usdc: string; xlm: string };

/** Recuperar una billetera desde una copia de Mi Plata. Todo se abre en el celular; solo se consulta la red de pruebas. */
export function Recuperar({ alRecuperar }: { alRecuperar: (direccion: string) => void }) {
  const [texto, setTexto] = useState("");
  const [nombre, setNombre] = useState("");
  const [c, setC] = useState("");
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [encontrada, setEncontrada] = useState<Encontrada | null>(null);
  const [acepto, setAcepto] = useState(false);
  const actual = typeof window === "undefined" ? null : estadoLlavero();
  const reemplaza = !!encontrada && !!actual && actual.tipo !== "ninguna" && actual.direccion !== encontrada.direccion;

  async function elegirArchivo(f: File | undefined) {
    setError(""); setEncontrada(null);
    if (!f) return;
    if (f.size > 20_000) return setError("Ese archivo es demasiado grande para ser una copia de Mi Plata.");
    setNombre(f.name);
    setTexto(await f.text());
  }

  async function abrir() {
    setOcupado(true); setError("");
    try {
      const { direccion, secreto } = await abrirRespaldo(texto, c);
      const saldo = await fetch(`/api/saldo?direccion=${direccion}`).then((r) => r.json());
      if (saldo.error) throw new Error("No pudimos consultar la red de pruebas. Intenta de nuevo.");
      if (!saldo.existe) throw new Error("Esa billetera no existe en la red de pruebas (Testnet). Mi Plata solo recupera billeteras de prueba.");
      setEncontrada({ direccion, secreto, usdc: saldo.usdc, xlm: saldo.xlm });
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo abrir la copia.");
    }
    setOcupado(false);
  }

  async function confirmar() {
    if (!encontrada) return;
    setOcupado(true); setError("");
    try {
      await guardarProtegida(encontrada.secreto, c, { reemplazar: reemplaza && acepto });
      setC("");
      alRecuperar(encontrada.direccion);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo recuperar.");
    }
    setOcupado(false);
  }

  if (encontrada)
    return (
      <>
        <div className="tarjeta">
          <p><strong>Encontramos tu billetera en la red de pruebas (Testnet)</strong></p>
          <p>Código para recibir: <strong>{acortarDireccion(encontrada.direccion)}</strong></p>
          <p>Saldo: <strong>{Number(encontrada.usdc).toFixed(2)} dólares digitales (USDC)</strong> · {Number(encontrada.xlm).toFixed(2)} lumens (XLM)</p>
        </div>
        {reemplaza && (
          <>
            <p className="error">⚠️ En este celular ya hay otra billetera ({acortarDireccion(actual!.direccion)}). Si sigues, se reemplaza. Si no tienes copia de esa otra, perderás el acceso a ella.</p>
            <label className="tarjeta" style={{ display: "block" }}>
              <input type="checkbox" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} style={{ width: 22, height: 22, marginRight: 8 }} />
              Entiendo y quiero reemplazarla
            </label>
          </>
        )}
        {error && <p className="error">{error}</p>}
        <button className="boton" onClick={confirmar} disabled={ocupado || (reemplaza && !acepto)}>{ocupado ? "Guardando…" : "Sí, recuperar esta billetera"}</button>
        <button className="boton secundario" onClick={() => setEncontrada(null)} disabled={ocupado}>Cancelar</button>
      </>
    );

  return (
    <>
      <Guia><p>Elige el archivo de tu copia de seguridad y escribe la contraseña con la que la creaste. Lo abro aquí, en tu celular: el archivo y la contraseña no se envían a ningún servidor.</p></Guia>
      <label className="boton secundario" style={{ display: "block", textAlign: "center" }}>
        📂 {nombre ? `Archivo: ${nombre}` : "Elegir el archivo de la copia"}
        <input type="file" accept=".json,application/json" hidden onChange={(e) => elegirArchivo(e.target.files?.[0])} aria-label="Archivo de la copia de seguridad" />
      </label>
      <label className="chico" htmlFor="c-recuperar">Contraseña de la copia</label>
      <input id="c-recuperar" type="password" value={c} onChange={(e) => setC(e.target.value)} autoComplete="current-password" />
      {error && <p className="error">{error}</p>}
      <button className="boton" onClick={abrir} disabled={ocupado || !texto || !c}>{ocupado ? "Abriendo… (tarda unos segundos)" : "Abrir mi copia"}</button>
    </>
  );
}
