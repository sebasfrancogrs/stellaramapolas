# Guión del video · Mi Plata (Stellar Amapolas)

Formato: **video de 3 a 4 minutos**, enlazado en el README y en la app. Se graba la pantalla del celular con voz encima. La entrega cierra el **domingo 20 de diciembre a las 11:59 pm** (hora de Colombia).

## Cómo grabarlo
- Celular con la app publicada, en modo vertical, brillo alto, sin notificaciones (modo no molestar).
- Grabación de pantalla del celular (Android: «Grabar pantalla»; iPhone: Centro de control).
- Portátil con Varial abierto en testnet para la toma del saldo que llega (se puede grabar aparte e insertar).
- Grabar por tramos (uno por fila de la tabla) y unirlos. Si un tramo sale mal, se repite solo ese.
- Voz: tranquila, frases cortas, sin jerga. Subtítulos si es posible.

## Guión

| Tramo | Duración | Voz | Pantalla |
|---|---|---|---|
| 1. El problema | 0:25 | «Las mujeres de Amapolas tienen sus pesos en TuCOP, en la red Celo. Para mercar con $20.000 tienen que pasar por varias apps y palabras en inglés. Y un error puede costar el mercado de la semana.» | Inicio con Ama |
| 2. La propuesta | 0:20 | «Mi Plata es una billetera que enseña mientras se usa. Ama acompaña cada paso, todo está en pesos y Stellar trabaja en silencio.» | Tocar «Empezar» |
| 3. Billetera para todas | 0:25 | «Quien ya tiene Varial, Meru o Decaf la puede usar. Las Amapolas nuevas no tienen: se la creamos en segundos, sin frases de 12 palabras.» | «No tengo. Quiero una nueva» → «Crear mi billetera» → Mi billetera |
| 4. Camino 1: desde Celo | 0:45 | «Trae $20.000 desde TuCOP. Antes de mover un peso, la app muestra el camino: el precio real de Mento, el emisor del peso digital; el paso de Celo a Stellar; y la llegada a su billetera.» | Traer desde TuCOP → $20.000 → ruta de 3 pasos → «Sí, enviar» → «¡Listo!» → comprobante en Stellar Expert |
| 5. El hallazgo | 0:30 | «Revisamos la red: en Uniswap el par COPm/USDC no tiene liquidez y Mento en la red principal hoy no cotiza. En la red de pruebas sí. Y no hemos validado una ruta operativa entre Celo y Stellar compatible con los activos y montos de este prototipo: ese es el paso que Mi Plata simula con su reserva.» | Tabla del README |
| 6. Camino 2: por Stellar | 0:15 | «Si Doña Marta le paga, ella comparte su QR, como un número de cuenta.» | Recibir → QR |
| 7. Qué puede hacer | 0:30 | «Puede enviar a otra persona, cambiar de moneda viendo antes cuánto recibe, y en «¿Cómo necesitas tu plata?» ver cómo pasarla a efectivo, a su banco o Bre-B, o a otra billetera, con las condiciones publicadas de cada servicio.» | Enviar a Varial → saldo que llega en el portátil; Cambiar → cotización |
| 8. Aprende jugando | 0:20 | «Y aprende: cómo pedir, enviar y cambiar plata, y a reconocer estafas.» | Una pregunta + insignia |
| 9. Real y siguiente paso | 0:20 | «Todo ocurrió en la red de pruebas de Stellar, con precios de referencia de Mento en su red de pruebas. Lo siguiente: el cambio real en Celo, el retiro con MoneyGram y probarlo con las Amapolas.» | Mi billetera |

Total: unos 3 min 50 s.

## Frases clave
- «No buscamos la app más compleja, sino la que una mamá entienda en 2 minutos.»
- «Cero jerga: nunca decimos blockchain, wallet ni gas.»
- «La comisión la paga la app: nunca hay costos sorpresa.»

## Preguntas probables del jurado
- *¿Dónde queda la clave?* En el celular de la persona; la app nunca la guarda en el servidor. En producción: passkeys (huella o PIN).
- *¿Quién paga las comisiones?* La app, desde su propia cuenta. Cuestan una fracción de centavo.
- *¿Por qué Stellar?* Pagos en segundos, comisiones mínimas, USDC nativo y salida a efectivo con MoneyGram, que se usa desde billeteras como Decaf o Meru (Mi Plata no está integrada con MoneyGram).
- *¿Y el puente de Celo?* No hemos validado una ruta operativa compatible con estos activos y montos (Allbridge documenta soporte para ambas redes); la app actúa como casa de cambio con reserva propia, y se puede cambiar por un puente cuando exista.
