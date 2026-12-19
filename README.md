# Stellar Amapolas

Prueba de concepto creada en el **Stellar Builder Day Medellín · Edición 1** (19 de diciembre de 2026) para la comunidad de **Amapolas**.

## Tracks

Este proyecto participa en los **dos tracks** del reto ([guía oficial](https://github.com/devlabx3/StellarBuilderDayMedV1)):

- **Track 1 · Liquidez complementaria y salida ágil de fondos** (track de registro): llevar los pesos digitales (COPm en Celo, billetera TuCOP) a USDC en Stellar, a la billetera que la persona elija, con salida a efectivo.
- **Track 2 · Educación financiera gamificada**: todo el recorrido lo acompaña un personaje guía, sin jerga, con montos en pesos y un minijuego antiestafas.

## La persona

Una mujer de la comunidad de Amapolas que tiene pesos en TuCOP y quiere sacarlos para mercar, sin saber qué es una blockchain.

## Recorrido

1. El personaje guía saluda y explica qué es "tu plata digital".
2. La app muestra cuántos dólares digitales (USDC) recibe por sus pesos.
3. La persona elige su billetera de destino en Stellar (Varial, Meru o Decaf).
4. Confirma y ve "Listo, te llegaron X USDC", con el comprobante de la transacción.
5. La guía explica cómo retirar en efectivo (MoneyGram, por ejemplo en Oro Express).
6. Minijuego "¿mensaje real o falso?" para reconocer estafas.

## Qué es real y qué está simulado

| Parte | Estado |
|---|---|
| Pago de USDC en Stellar (la app paga la comisión) | **Real, en testnet** |
| Conversión COPm → USDC en Celo y puente a Stellar | Simulado |
| Retiro en efectivo | Guía; retiro de prueba si alcanza el tiempo |

**Solo testnet:** nada de este repositorio mueve dinero real.

## Equipo

| Integrante | Rol |
|---|---|
| [@sebasfrancogrs](https://github.com/sebasfrancogrs) | Desarrollo |

## Estado

En construcción durante el evento.
