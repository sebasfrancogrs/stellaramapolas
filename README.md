# Stellar Amapolas

Prueba de concepto creada en el **Stellar Builder Day Medellín · Edición 1** (19 de diciembre de 2026) para la comunidad de **Amapolas**.

## Tracks

Este proyecto participa en los **dos tracks** del reto ([guía oficial](https://github.com/devlabx3/StellarBuilderDayMedV1)):

- **Track 1 · Liquidez complementaria y salida ágil de fondos** (track de registro): llevar los pesos digitales (COPm en Celo, billetera TuCOP) a USDC en Stellar, a la billetera que la persona elija, con salida a efectivo.
- **Track 2 · Educación financiera gamificada**: todo el recorrido lo acompaña un personaje guía, sin jerga, con montos en pesos y un minijuego antiestafas.

## La persona

Una mujer de la comunidad de Amapolas que tiene pesos en TuCOP y quiere sacarlos para mercar, sin saber qué es una blockchain.

## Qué puede hacer la persona

Todo parte de **Mi billetera**, que muestra el saldo en pesos.

**¿Cómo le llega la plata?**
- **Desde TuCOP (otra red, Celo):** sus pesos digitales (COPm) se cambian a dólares y llegan a su billetera en Stellar.
- **Por Stellar:** comparte su código o un QR (enlace de cobro SEP-7) y otra persona le envía.

**¿Qué puede hacer con ella?**
- Enviar a otra persona, siempre con confirmación.
- Cambiar entre dólares digitales (USDC) y lumens (XLM), viendo antes cuánto recibe.
- «¿Cómo necesitas tu plata?»: efectivo, cuenta bancaria o Bre-B, u otra billetera. Explica alternativas documentadas (Decaf, Meru, MoneyGram) con sus fuentes y dice cuándo se continúa en otra app. Mi Plata no ejecuta retiros.

**Billetera para todas:** puede usar la que ya tiene (Varial, Meru o Decaf) o crear una nueva en segundos, sin frases de 12 palabras.

**Aprende jugando:** lecciones cortas sobre pedir, enviar y cambiar plata, y un juego de «¿real o estafa?».

## El reto del Track 1: de COPm (Celo) a Stellar

Lo que encontramos al revisar la red el 19 de diciembre de 2026:

| Ruta | Resultado |
|---|---|
| Uniswap v3, COPm/USDC en Celo | Los pools existen pero **no tienen liquidez** |
| Mento (emisor de COPm), COPm → USDm en Celo | El par existe, pero hoy **no cotiza** («no valid median»: el oráculo de precios no tiene datos frescos) |
| Mento en **Celo Sepolia** (red de pruebas) | **Funciona**: 20.000 COPm ≈ 5,78 dólares |
| Puente Celo → Stellar | CCTP de Circle incluye Stellar pero no Celo. Allbridge documenta soporte para Celo y Stellar, pero **no hemos validado una ruta operativa** compatible con los activos y montos de este prototipo |

Por eso la app cotiza con Mento (red principal si responde; si no, la de pruebas; si no, la TRM oficial) y hace el puente con su propia reserva, como una casa de cambio.

## Qué es real y qué está simulado

| Parte | Estado |
|---|---|
| Precio COPm → dólar | **Real**, del protocolo Mento (o TRM oficial de respaldo) |
| Puente de Celo a Stellar | Simulado: la app entrega USDC desde su reserva |
| Pagos, envíos, cambios de moneda y billeteras nuevas en Stellar | **Reales, en testnet** |
| Retiro en efectivo | Guía |

**Solo testnet:** nada de este repositorio mueve dinero real.

## Equipo

| Integrante | Rol |
|---|---|
| [@sebasfrancogrs](https://github.com/sebasfrancogrs) | Desarrollo |

## Estado

En construcción durante el evento.
