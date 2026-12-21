# Stellar Amapolas · Mi Plata

**Mi Plata** es una aplicación web para el celular que acompaña a las mujeres de la comunidad de **Amapolas** a mover y usar su plata digital con confianza. La guía **Ama**, una amapola que habla en frases cortas, explica cada paso sin jerga.

Es una **prueba de concepto** (PoC) creada en el **Stellar Builder Day Medellín · Edición 1** (19 y 20 de diciembre de 2026). **Funciona solo en la red de pruebas de Stellar (Testnet): no maneja dinero real.**

| | |
|---|---|
| 📱 Aplicación publicada | **https://stellar.sefraur.dpdns.org** (se puede instalar en el celular) |
| 🎬 Video de demostración | ⏳ **Pendiente**: se enlazará aquí cuando esté alojado |
| 📜 Guion de la demostración | [docs/guion-demo.md](docs/guion-demo.md) |
| 🔬 Validación Celo → Stellar | [Ruta cotizada por LI.FI, sin ejecución de fondos](docs/validacion-celo-stellar.md) |
| 🧭 Retos oficiales | [Stellar Builder Day V1](https://github.com/devlabx3/StellarBuilderDayMedV1) |

## El problema

Muchas mujeres de Amapolas, varias de ellas madres cabeza de familia, reciben **pesos digitales (COPm)** en la billetera TuCOP, que funciona en la red Celo. Para usar esa plata en el día a día (mercar, pagar servicios, ayudar a la familia) tienen tres barreras:

1. **Acceso:** pasar esos pesos a una moneda y una red donde haya más formas de recibir, enviar y retirar.
2. **Confianza:** las billeteras digitales usan palabras raras («wallet», «seed phrase», «fee») y un error puede hacer perder la plata.
3. **Seguridad:** si se pierde o roban el celular, ¿qué pasa con la plata? ¿Cómo distinguir una estafa?

## La propuesta de valor

- Un recorrido guiado, en español colombiano y con montos en pesos, donde cada término técnico va con su nombre cotidiano: **dólares digitales (USDC)**, **código para recibir (dirección pública)**, **clave secreta (clave privada)**.
- Libertad para elegir billetera: crear una en Mi Plata o usar la que ya tiene (Varial, Meru, Decaf).
- Un modo práctica para perder el miedo antes de mover cualquier cosa.
- Protección de la billetera con contraseña, bloqueo y copia de seguridad.
- Un taller de educación financiera, no un videojuego.

**Visión:** una plataforma de inclusión financiera que nace con Amapolas y que, una vez validada con la comunidad, podría servir a otras comunidades con plata digital y poco acceso a servicios financieros.

## Relación con los retos oficiales

Lo que sigue describe la **contribución** del proyecto a cada reto. No afirmamos haber cumplido requisitos que no hemos verificado.

- **Track 1 · Liquidez y acceso al dinero** (track de registro): demuestra en Testnet el camino de TuCOP a una billetera en Stellar con dólares digitales (USDC), con precio de referencia real de Mento, y orienta sobre cómo convertir esa plata en efectivo o en plata en el banco con servicios que existen hoy. El tramo desde Celo está **simulado** (ver [Arquitectura](#arquitectura)).
- **Track 2 · Educación financiera gamificada:** Ama acompaña todo el recorrido; «Aprende con Ama» incluye un taller interactivo de presupuesto, preguntas de la vida diaria con segunda oportunidad y explicación, y el botón «¿Qué significa?».

## Funcionalidades implementadas

Todas están disponibles en la aplicación publicada.

| Funcionalidad | Qué hace | Tipo |
|---|---|---|
| Recorrido guiado por Ama | Pantallas cortas, botones grandes, montos en pesos, «← Mi billetera» siempre visible | Interfaz |
| Modo práctica | Recorrido completo con saldo de práctica que se actualiza; **no envía nada a Stellar** | Simulado |
| Crear billetera | La clave nace en el celular; Mi Plata paga la apertura de la cuenta y el celular firma la aceptación de USDC | Testnet real |
| Usar billetera existente | Varial, Meru o Decaf: se pega el código para recibir y se revisa en la red que acepte USDC | Testnet real (lectura) |
| Traer desde TuCOP | Cotiza con Mento y Mi Plata entrega los USDC desde su reserva de pruebas, con el mismo precio aceptado | Celo simulado, Stellar real en Testnet |
| Recibir | Código, QR (enlace de cobro SEP-7) y compartir el QR como imagen | Interfaz |
| Enviar USDC | Revisión antes de confirmar; firma el celular | Testnet real |
| Cambiar USDC ↔ XLM | Cotización del mercado de Stellar antes de confirmar | Testnet real |
| Comprobantes | Monto, comisión, quién la pagó y enlace al explorador | Testnet real |
| «¿Cómo necesitas tu plata?» | Efectivo, banco o Bre-B, u otra billetera: alternativas documentadas (Decaf, Meru, MoneyGram) con fuentes; dice cuándo se sigue en otra app | Orientación, sin integración |
| PWA | Instalable desde el navegador; página «sin conexión»; el caché no guarda saldos, claves ni respuestas de la API | Interfaz |
| Mi seguridad | Código para recibir, proteger, desbloquear y bloquear; Ama explica contraseña, dirección pública y clave privada | Celular |
| Cifrado y bloqueo | Clave guardada solo cifrada; bloqueo manual y a los 5 minutos; bloqueada no firma; antes de firmar se comprueba que la clave es de la billetera elegida | Celular |
| Copia de seguridad y recuperación | Archivo cifrado `mi-plata-respaldo` (versión 1, solo Testnet) que se recupera en otro dispositivo con la contraseña | Celular |
| Aprende con Ama | Preguntas sobre pedir, enviar, cambiar y reconocer estafas, con puntos y segunda oportunidad | Educación |
| «Organiza tu plata» | Repartir $100.000 ficticios entre mercado, servicios, transporte y ahorro; Ama orienta sin imponer un reparto | Educación, dinero ficticio |
| «¿Qué significa?» | Explicación corta de 7 términos (COPm, USDC, billetera, dirección, clave, Testnet, comisión) que se cierra sin perder el paso | Educación |

### Detalle de seguridad (prueba de concepto)

- Cifrado con **Web Crypto**, la API estándar del navegador, sin criptografía propia: **AES-GCM de 256 bits** con una llave derivada de la contraseña con **PBKDF2-HMAC-SHA256 de 600 000 iteraciones** (valor recomendado por la [guía de OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)).
- La contraseña nunca se guarda. El servidor nunca recibe la clave ni la contraseña: para abrir una cuenta solo recibe la **dirección pública**.
- La dirección y la red quedan atadas al cifrado: un archivo de respaldo alterado no se abre.
- Las billeteras creadas con la versión anterior (clave sin cifrar) siguen funcionando y se protegen con un paso explícito; la versión sin cifrar se borra solo después de comprobar que la protegida se abre.

## Arquitectura

```mermaid
flowchart LR
  subgraph SIM["🎭 SISTEMA SIMULADO"]
    T["TuCOP · COPm<br/>red Celo"]
  end
  subgraph REF["📈 SOLO CONSULTA DE PRECIO"]
    M["Mento (Celo)<br/>cotización COPm→dólar<br/>respaldo: TRM datos.gov.co"]
  end
  subgraph APP["📱 Mi Plata (Next.js, PWA)"]
    UI["Celular: pantallas, Ama,<br/>clave cifrada y firma"]
    API["Servidor: cuenta de la app<br/>(reserva USDC de pruebas)"]
  end
  subgraph TN["✅ FUNCIONAL EN STELLAR TESTNET"]
    H["Horizon / RPC Testnet<br/>abrir cuentas · aceptar USDC · pagos · cambios USDC↔XLM"]
  end
  subgraph EXT["🔗 SERVICIOS EXTERNOS NO INTEGRADOS"]
    R["Retiro: Decaf · Meru · MoneyGram"]
    W["Billeteras: Varial · Meru · Decaf"]
  end
  T -. "simulado: no hay puente<br/>operativo validado" .-> API
  API -- "consulta" --> M
  API -- "entrega USDC de pruebas" --> H
  UI -- "firma en el celular" --> H
  UI -. "solo orientación y enlaces" .-> R
  UI -. "solo recibe su dirección pública" .-> W
```

- **No existe un puente operativo entre Celo y Stellar en esta app.** LI.FI ya cotiza una ruta en la red principal ([validación experimental](docs/validacion-celo-stellar.md)), pero no la hemos ejecutado ni está conectada a la app. Mi Plata entrega USDC de pruebas desde su propia reserva, al precio cotizado con Mento, como lo haría una casa de cambio.
- El servidor firma solo con la cuenta de la app (pagos desde la reserva y apertura de cuentas). Las operaciones de la persona las firma su celular.
- Pila: Next.js 16, React 19, TypeScript, `@stellar/stellar-sdk` 17, Vitest. Desplegada en un servidor propio con Coolify.

### Qué encontramos sobre el tramo Celo → Stellar (19 de diciembre de 2026)

| Ruta | Resultado |
|---|---|
| Uniswap v3, COPm/USDC en Celo | Los pools existen pero **no tienen liquidez** |
| Mento, COPm → USDm en Celo (red principal) | El par existe; ese día **no cotizaba** («no valid median»: el oráculo no tenía datos frescos). La app lo consulta primero cada vez |
| Mento en **Celo Sepolia** (red de pruebas) | **Cotiza**: 20.000 COPm ≈ 5,78 dólares |
| Puente Celo → Stellar | CCTP de Circle incluye Stellar pero no Celo. Allbridge documenta soporte para Celo y Stellar, pero no lo validamos |
| **LI.FI (20 de diciembre, 22:35)** | **Cotiza una ruta completa** COPm (Celo) → USDC de Circle (Stellar), vía OpenOcean y Layerswap: 20.000 COPm → unos 5,75 USDC estimados (mínimo reportado por el proveedor: 5,41 USDC), comisiones de unos 0,06 USD. **Cotización externa en la red principal, sin ejecutar ni garantizada.** Ver [validación experimental](docs/validacion-celo-stellar.md) |

## Evidencias verificables

### Transacciones en Stellar Testnet

Todas exitosas, con comisión de 100 stroops (0,00001 XLM). Verificadas en Horizon Testnet el 20 de diciembre de 2026.

| Transacción | Qué demuestra |
|---|---|
| [`7b86ae71…5ee1`](https://stellar.expert/explorer/testnet/tx/7b86ae718173fc47f4918f0f95767eab36d066f11d1b1dc46bb8501c83635ee1) | «Traer desde TuCOP»: la app pagó 2,89 USDC, exactamente la cotización aceptada (la API rechaza con 409 si el precio cambió) |
| [`1068c1a9…6bb1`](https://stellar.expert/explorer/testnet/tx/1068c1a96f824446b1cbc0dcadf4ea0e7bfa80b0c12b23ac748f9547f74b6bb1) | Billetera nueva: la app abrió la cuenta `GBU3VL…AL4Z` cuya clave se creó en el navegador |
| [`382fb981…8ceb`](https://stellar.expert/explorer/testnet/tx/382fb9815839a194231a085104a9392b68d0cecb0389b708ffccce7176df8ceb) | La billetera nueva firmó **desde el navegador** que acepta USDC (cuenta de origen `GBU3VL…`) |
| [`567db944…c757`](https://stellar.expert/explorer/testnet/tx/567db944f6573b959ace0a84d38d7f9a3f5dbfbe2f59b5a6fedf9ee280b5c757) | «Traer desde TuCOP» por la interfaz: $10.000 → 2,90 USDC a la billetera nueva |
| [`9c99ea62…b82f`](https://stellar.expert/explorer/testnet/tx/9c99ea62faf8cb7b3a13a9efc0246b75aff9d39d9d0aae15126f792c6e62b82f) | Envío de 0,58 USDC, firmado después de bloquear la billetera y desbloquearla con la contraseña correcta (la incorrecta fue rechazada) |
| [`5215af9f…17c5`](https://stellar.expert/explorer/testnet/tx/5215af9f074bfb8b6faee040fff8a14429b8c77cabbfb935f1af0629dc7417c5) | Envío de 0,29 USDC firmado por la billetera **recuperada** desde su copia de seguridad, con la misma dirección |

### Pruebas automatizadas

`npx vitest run` (20 de diciembre de 2026): **59 pruebas pasan y 4 se omiten** (13 archivos). Las 4 omitidas corren contra la red de pruebas solo con `TESTNET=1`.

Cubren, entre otras cosas:
- La misma cotización en confirmación, envío y comprobante.
- Las fuentes de las alternativas de retiro.
- Que la PWA no guarde datos financieros.
- **Cifrado:** la clave y la contraseña no quedan en claro; una contraseña incorrecta o un respaldo alterado no abren.
- **Bloqueo y firma:** bloqueada no firma, y no se firma con la clave de otra billetera.
- **Migración y reemplazo:** la migración no borra nada si falla, y reemplazar una billetera exige confirmación.
- **Presupuesto:** los totales del taller cuadran y no se aceptan valores negativos ni excesos.

### Pruebas manuales del propietario del proyecto

Estas pruebas las hizo a mano el propietario; no son pruebas automatizadas:

> «Instalé la PWA en Android y comprobé su funcionamiento. Creé una billetera nueva desde el celular, generé una copia de seguridad y posteriormente recuperé la billetera desde el computador utilizando el archivo y la contraseña».

## Limitaciones

- **No maneja dinero real.** Todo ocurre en la red de pruebas de Stellar (Testnet).
- **El tramo desde Celo está simulado.** Existe una ruta cotizada por LI.FI, pero no ejecutada; la app no la usa y no lee ni firma en TuCOP.
- **No hay una integración operativa de retiro de efectivo.** Mi Plata solo orienta hacia servicios existentes.
- **Las cotizaciones son referencias, no precios garantizados.** Un servicio real puede dar otro precio.
- **Los servicios externos pueden cobrar comisiones.** En la app, la comisión de la red la paga Mi Plata o es de unos 0,00001 XLM.
- **La seguridad no ha sido auditada** para uso en producción. Riesgos conocidos:
  - Web Crypto no ofrece Argon2.
  - La contraseña mínima es de 12 caracteres.
  - Mientras está desbloqueada, la clave vive en la memoria del navegador.
- **Todavía no se ha hecho una validación formal de usabilidad** con las mujeres de Amapolas.

## Cómo correrlo

```bash
npm install
cp .env.example .env   # poner APP_SECRET_KEY de una cuenta de Testnet con XLM y USDC de prueba
npm run dev
npx vitest run
```

## Equipo

| Integrante | Rol |
|---|---|
| [@sebasfrancogrs](https://github.com/sebasfrancogrs) | Desarrollo |
