"use client";
import { QueSignifica } from "./QueSignifica";
import { useState } from "react";
import { Guia } from "./Guia";
import { CrearContrasena, Desbloquear } from "./Contrasena";
import { usarLlavero } from "./usarLlavero";
import { CrearCopia, Recuperar } from "./Respaldo";
import { bloquear, protegerAnterior } from "@/lib/llavero";
import type { Destino } from "@/lib/recorrido";

type Props = { destino: Destino; practica: boolean; alRecuperar: (direccion: string) => void };

export function PantallaSeguridad({ destino, practica, alRecuperar }: Props) {
  const [seccion, setSeccion] = useState<"" | "copia" | "recuperar">("");
  const [estado] = usarLlavero();
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");
  const [copiado, setCopiado] = useState(false);
  const real = destino.direccion.length === 56;
  const esMia = !!estado && estado.tipo !== "ninguna" && estado.direccion === destino.direccion;

  async function proteger(c: string) {
    setOcupado(true); setError("");
    try {
      await protegerAnterior(c);
    } catch (e) {
      setError(`${e instanceof Error ? e.message : "No se pudo proteger."} Tu billetera sigue funcionando como antes.`);
    }
    setOcupado(false);
  }

  return (
    <>
      <h1>🔒 Mi seguridad</h1>
      <Guia>
        <p>Hay tres cosas distintas. No las confundas: <QueSignifica t="clave" /></p>
        <ul style={{ paddingLeft: 20, margin: "6px 0" }}>
          <li><strong>Código para recibir (dirección pública):</strong> como tu número de cuenta. Lo puedes compartir para que te paguen.</li>
          <li><strong>Clave secreta (clave privada):</strong> la que firma y mueve tu plata. Quien la tenga, manda en tu billetera. <strong>¡NUNCA la compartas!</strong> Mi Plata la guarda cifrada en este celular y no te la muestra.</li>
          <li><strong>Contraseña de protección:</strong> la que tú inventas para abrir esa clave en este celular. Sin ella, quien tome tu celular no puede enviar ni cambiar.</li>
        </ul>
      </Guia>

      {practica && <p className="nota">En el modo práctica no hay clave ni contraseña. Sal de la práctica y crea tu billetera para protegerla.</p>}

      {!practica && real && (
        <div className="tarjeta">
          <p className="chico" style={{ margin: 0 }}>Tu código para recibir (dirección pública)</p>
          <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>{destino.direccion}</p>
          <button className="boton secundario" onClick={() => navigator.clipboard.writeText(destino.direccion).then(() => setCopiado(true)).catch(() => {})}>
            {copiado ? "✅ Copiado" : "Copiar mi código"}
          </button>
        </div>
      )}

      {!practica && estado && !esMia && (
        <Guia><p>Tu billetera es de <strong>{destino.billetera}</strong>. Su clave secreta la guarda esa app, no Mi Plata. Protégela allá: activa su bloqueo con PIN o huella y guarda su frase de recuperación en papel.</p></Guia>
      )}

      {esMia && estado?.tipo === "sin-proteger" && (
        <>
          <p className="error">⚠️ Tu billetera todavía no está protegida: su clave está guardada sin cifrar en este celular.</p>
          <h2>Protege tu billetera</h2>
          <Guia><p>Inventa una contraseña. Con ella cifro tu clave. Hasta comprobar que la puedo abrir, no borro nada.</p></Guia>
          {error && <p className="error">{error}</p>}
          <CrearContrasena textoBoton="🔒 Proteger mi billetera" ocupado={ocupado} alListo={proteger} />
        </>
      )}

      {esMia && estado?.tipo === "protegida" && (
        estado.desbloqueada ? (
          <div className="tarjeta" style={{ textAlign: "center" }}>
            <p><span className="insignia insignia-verde">🔓 Desbloqueada</span></p>
            <p className="chico">Se bloquea sola a los 5 minutos sin usarla, o al tocar «Salir».</p>
            <button className="boton" onClick={bloquear}>🔒 Bloquear ahora</button>
          </div>
        ) : (
          <>
            <p className="tarjeta" style={{ textAlign: "center" }}><span className="insignia insignia-verde">🔒 Protegida y bloqueada</span></p>
            <Desbloquear />
          </>
        )
      )}

      {!practica && (
        <>
          <h2>Copia de seguridad</h2>
          {esMia && estado?.tipo === "protegida" && (
            seccion === "copia" ? <CrearCopia /> : <button className="boton secundario" onClick={() => setSeccion("copia")}>💾 Crear una copia de seguridad</button>
          )}
          {esMia && estado?.tipo === "sin-proteger" && <p className="chico">Primero protege tu billetera; después podrás crear su copia de seguridad.</p>}
          {seccion === "recuperar"
            ? <Recuperar alRecuperar={alRecuperar} />
            : <button className="boton secundario" onClick={() => setSeccion("recuperar")}>📂 Recuperar mi billetera desde una copia</button>}
        </>
      )}

      <p className="chico">
        Esta protección es de una <strong>prueba de concepto</strong> en la red de pruebas (Testnet). Usa cifrado estándar del navegador
        (AES-GCM con una llave derivada de tu contraseña, PBKDF2), pero no ha pasado por una auditoría de seguridad completa.
      </p>
    </>
  );
}
