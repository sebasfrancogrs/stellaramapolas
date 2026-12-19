# CLAUDE.md — Stellar Amapolas

Prueba de concepto en Stellar testnet para la comunidad de Amapolas (Tracks 1 y 2 del Stellar Builder Day Medellín). Guía oficial: https://github.com/devlabx3/StellarBuilderDayMedV1

## Reglas
- **Solo testnet.** Nunca claves de mainnet.
- **Secretos solo en `.env`** (ignorado por git). En el repositorio va `.env.example` sin valores.
- Antes de usar una función del SDK, leer los tipos instalados en `node_modules/@stellar/stellar-sdk`. No escribirla de memoria.
- Distinguir verificado, inferencia y sin verificar. Si cambia un supuesto, escribir "Cambio de enfoque: … porque …" antes de seguir.
- En la cadena nunca van nombres ni documentos de las personas.

## Pila
Next.js + TypeScript, Node >= 22.12, `@stellar/stellar-sdk` v17, pruebas con el ejecutor de pruebas del proyecto.

## Datos de Stellar (verificados el 2026-12-18)
- USDC testnet, emisor: `GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5`
- Fondos de prueba: Friendbot (XLM) y faucet.circle.com (USDC, red Stellar)
- RPC es la vía recomendada; Horizon es heredada. El RPC público guarda unos 7 días de eventos.
- Memo de texto: máximo 28 bytes.

## Flujo de trabajo
1. Plan corto antes de escribir código.
2. Prueba primero, implementación después.
3. Ejecutar pruebas y mostrar la salida real.
4. Un commit por cambio lógico, mensaje claro, rama por tarea.
5. Al cerrar una tarea: Estado actual / Decisiones tomadas / Siguiente paso.

## Comandos
- Instalar: [completar]
- Desarrollo: [completar]
- Pruebas: [completar]

## Aislamiento
- El tramo simulado de Celo (cotización COPm → USDC) vive solo en un archivo, para cambiarlo por uno real sin tocar el resto.
- Cero jerga en la interfaz: saldo, enviar, ahorrar, mi clave. Nunca "blockchain", "gas", "wallet" ni "seed phrase".
