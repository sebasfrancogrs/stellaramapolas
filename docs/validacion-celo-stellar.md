# Validación experimental de una ruta de interoperabilidad Celo → Stellar

**Validación experimental de una ruta de interoperabilidad, mediante cotización externa, sin ejecución de fondos.**

- Fecha de las consultas: 20 de diciembre de 2026, 22:35–22:37 hora de Colombia (03:35–03:37 UTC del 21 de diciembre).
- Todas las consultas fueron **de solo lectura**: sin billeteras, sin firmas, sin aprobaciones de gasto, sin órdenes y sin llamar a `/stepTransaction`.
- Para repetirlas: `./scripts/consultar-ruta-lifi.sh 20000` (o 5000, 10000).

## Clasificación del resultado

| Categoría | ¿Se obtuvo? |
|---|---|
| A. Ruta completa cotizada por un proveedor (red principal) | ✅ **Sí**: LI.FI cotizó COPm (Celo) → USDC (Stellar) para 5.000, 10.000 y 20.000 COPm |
| B. Cotizaciones parciales independientes | No fue necesario armarlas |
| C. Ruta hipotética no validada | — |
| D. Transferencia realmente ejecutada | ❌ **No**: no se movió ningún fondo |

Una cotización no prueba que la transferencia se complete: falta ejecutarla con fondos reales, lo que queda **fuera del alcance** de este hackathon.

## Identidad de los activos (verificada, no por coincidencia de símbolo)

| Activo | Identificador | Cómo se verificó |
|---|---|---|
| COPm en Celo (red principal, chain ID 42220) | `0x8A567e2aE79CA692Bd748aB832081C45de4041eA`, 18 decimales | Aparece como «StableTokenCOP» en la [lista oficial de direcciones de Mento](https://docs.mento.org/mento-v3/build/deployments/addresses); `symbol()` = «COPm» y `decimals()` = 18, consultados por RPC a `forno.celo.org`; LI.FI lo lista como «Mento Colombian Peso», 18 decimales |
| USDC en Stellar (red principal) | Emisor `GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN` | [Direcciones oficiales de Circle](https://developers.circle.com/stablecoins/usdc-contract-addresses) |
| SAC de ese USDC (identificador que usa LI.FI) | `CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75`, 7 decimales | Calculado con el SDK del proyecto: `new Asset("USDC", "GA5ZSEJY…").contractId(Networks.PUBLIC)`; coincide con el USDC que lista LI.FI |
| Stellar en LI.FI | chain ID `1201081091099710`, clave `xlm`, tipo `STL` | `GET /v1/chains?chainTypes=EVM,STL` |

No es el USDC de testnet (`GBBD47IF…`) que usa la aplicación.

## Consultas de ruta (`POST https://li.quest/v1/advanced/routes`, parámetro `slippage: 0.03`)

Respuestas originales de la API, sin datos sensibles (la consulta no incluye billeteras; la dirección `0x1231DEB6…4EaE` que aparece es el contrato de LI.FI): [`docs/evidencias/lifi/`](evidencias/lifi/), consulta del 2026-12-21 03:36:00–03:36:02 UTC (22:36 hora de Colombia).

| COPm consultados | Valor de origen (LI.FI) | Recepción estimada | Mínimo reportado por el proveedor | Comisiones | Gas | Tiempo estimado | Camino |
|---|---|---|---|---|---|---|---|
| 5.000 | 1,47 USD | **1,413 USDC** | 1,330 USDC | LI.FI 0,0037 USD · Layerswap 0,0356 USD | 0,0022 USD | 15 s | COPm → CELO (OpenOcean) → USDC en Stellar (Layerswap) |
| 10.000 | 2,94 USD | **2,859 USDC** | 2,690 USDC | LI.FI 0,0073 USD · Layerswap 0,0359 USD | 0,0023 USD | 10 s | COPm → USDC en Celo (OpenOcean) → USDC en Stellar (Layerswap) |
| 20.000 | 5,87 USD | **5,748 USDC** | 5,408 USDC | LI.FI 0,0147 USD · Layerswap 0,0416 USD | 0,0023 USD | 10 s | COPm → USDC en Celo (OpenOcean) → USDC en Stellar (Layerswap) |

- **Por qué el mínimo está un 5,9 % por debajo del estimado (verificado en las respuestas):** el 3 % se aplica **a cada paso** de cambio, no a la ruta completa. Cada respuesta trae dos pasos con `slippage` 0,03 y un mínimo igual al 97 % de su estimado: el cambio en Celo (OpenOcean) y el paso a Stellar (Layerswap). Compuestos dan 0,97 × 0,97 = 0,9409, es decir, 5,91 % menos en los tres montos (con 5.000 COPm, el 5,87 % sale de redondear las cifras a tres decimales). Por ejemplo, con 20.000 COPm: 57.482.040 × 0,9409 ≈ 54.084.841 unidades (5,408 USDC), igual al `toAmountMin` reportado.
- Antes de esos pasos, LI.FI cobra su comisión en COPm (`feeCollection`): de 20.000 COPm entran 19.950 al cambio.
- Ninguna cifra está garantizada: son estimaciones del proveedor en ese momento.
- Para comparar, la app entrega en la red de pruebas unos 5,79 USDC por $20.000 con el precio de Mento; LI.FI estima 5,75 USDC.

### Rutas que el proveedor descartó o no pudo cotizar (mismas en los tres montos)

- `COPm → Layerswap` directo: «NO_POSSIBLE_ROUTE: The source or destination asset is not supported». Layerswap no recibe COPm: hace falta cambiarlo primero en Celo.
- `lifiIntents`: «TOOL_SPECIFIC_ERROR: LiFi Intents API returned empty quote data».
- Algunas variantes COPm → USDC, CELO o USDT por otros intercambiadores: «NO_POSSIBLE_ROUTE: No quote found».
- Por eso la única ruta que quedó es la de OpenOcean más Layerswap.

## Conclusión técnica

- **Hecho verificado:** a esta hora, LI.FI cotiza una ruta completa desde el COPm oficial de Mento en Celo hasta el USDC oficial de Circle en Stellar. Cotiza los montos pequeños del prototipo, con comisiones de unos 0,04–0,06 USD y unos 10–15 segundos estimados.
- **Corrección a lo que decíamos antes:** el 19 de diciembre concluimos que no había una ruta validada. Hoy existe al menos **una ruta cotizada** (categoría A). Sigue sin ser una ruta **operativa comprobada**, porque no la ejecutamos.
- **Sin verificar:**
  - que la ejecución se complete;
  - cuánto llega realmente;
  - la liquidez con montos distintos u otros horarios;
  - los requisitos de la cuenta de destino (en Stellar necesita aceptar USDC);
  - si TuCOP permite firmar estas operaciones.
- **No hay versión en la red de pruebas:** esta ruta es solo de la red principal. LI.FI tiene «Stellar Testnet» (`1201081091099711`), pero no consultamos una ruta de pruebas desde Celo.

## Qué es cada cosa

| Qué | Dónde ocurre | Estado |
|---|---|---|
| Cotización de LI.FI, COPm → USDC | Red principal de Celo y Stellar | Solo cotización externa: **no se ejecutó** |
| «Traer desde TuCOP» en la app | Tramo de Celo | **Simulado**: la app entrega USDC de su reserva de pruebas |
| Pagos, envíos y cambios en la app | Stellar **Testnet** | **Reales** en la red de pruebas, sin dinero real |
| Retiro a efectivo o banco | Servicios externos | **No integrado**: solo orientación |

## Lo que no se hizo (y por qué)

- **No se agregó una pantalla en la aplicación** con «Consultar cuánto podría recibir». Se priorizó la entrega y la grabación del video, sin tocar la versión publicada.
- **Allbridge Core no se consultó.** LI.FI ya devolvió una ruta completa y el tiempo estaba acotado.
- **Fuera del alcance:** ejecutar el puente con fondos, manejar dinero real e integrar la firma de TuCOP.
