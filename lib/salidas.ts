// "¿Cómo necesitas tu plata?": alternativas para disponer de los dólares digitales.
// Solo datos de documentación pública, consultada el 2026-12-20. Mi Plata no está integrada con ninguno
// de estos servicios: cada uno se hace en su propia app, en la red principal (con dinero real).

export type Fuente = { nombre: string; url: string; consultada: string };
export type Opcion = {
  nombre: string;
  /** App externa donde la persona debe continuar; null si se hace dentro de Mi Plata. */
  continuasEn: string | null;
  pasos: string[];
  condiciones: string[];
  noDocumentado: string[];
  fuentes: Fuente[];
};
export type Salida = { id: "efectivo" | "banco" | "billetera"; titulo: string; icono: string; opciones: Opcion[] };

const HOY = "2026-12-20";
const DECAF_BANCO: Fuente = { nombre: "Decaf · Retiros en Colombia", url: "https://intercom.help/decaf/es/articles/11180732-retiros-en-colombia", consultada: HOY };
const DECAF_EFECTIVO: Fuente = { nombre: "Decaf · Retira a efectivo con MoneyGram", url: "https://intercom.help/decaf/es/articles/11403352-retira-a-efectivo-con-moneygram", consultada: HOY };
const MERU_TARIFAS: Fuente = { nombre: "Meru · Tarifas", url: "https://getmeru.com/fees/", consultada: HOY };
const STELLAR_MONEYGRAM: Fuente = { nombre: "Stellar · MoneyGram", url: "https://stellar.org/es/productos-y-herramientas/moneygram", consultada: HOY };

export const SALIDAS: Salida[] = [
  {
    id: "efectivo",
    titulo: "En efectivo",
    icono: "💵",
    opciones: [
      {
        nombre: "Decaf + MoneyGram",
        continuasEn: "Decaf",
        pasos: [
          "En Decaf: Enviar → MoneyGram → elige el país y sigue los pasos.",
          "Decaf te da un número de referencia de MoneyGram.",
          "Vas a un punto MoneyGram y recoges el efectivo.",
        ],
        condiciones: ["Necesitas dólares digitales (USDC) en la red Stellar.", "Límite publicado: hasta 2.500 USDC al día."],
        noDocumentado: ["La página no dice el monto mínimo ni la comisión.", "No menciona a Colombia en el texto: confirma en la app que tu país y tu punto están disponibles."],
        fuentes: [DECAF_EFECTIVO, STELLAR_MONEYGRAM],
      },
      {
        nombre: "Meru + MoneyGram",
        continuasEn: "Meru",
        pasos: ["En Meru, elige retirar con MoneyGram y sigue los pasos de la app."],
        condiciones: ["Tabla de tarifas de Meru: retiro con MoneyGram 0,5 USD.", "Meru dice que la tarifa exacta se muestra en la app antes de confirmar y que puede cambiar."],
        noDocumentado: ["La tabla no publica montos mínimos ni máximos."],
        fuentes: [MERU_TARIFAS],
      },
    ],
  },
  {
    id: "banco",
    titulo: "En mi cuenta bancaria o por Bre-B",
    icono: "🏦",
    opciones: [
      {
        nombre: "Decaf → cuenta bancaria en Colombia",
        continuasEn: "Decaf",
        pasos: [
          "Completa la verificación de identidad en Decaf.",
          "Agrega los datos de tu cuenta bancaria (también puede ser Nequi).",
          "Elige retirar USDC de Stellar y recibe los pesos en tu cuenta.",
        ],
        condiciones: [
          "Mínimo publicado: 10 USDC (unos $34.500, aproximado). Montos más pequeños no alcanzan.",
          "Máximo diario publicado: 23.000 USDC a Nequi; 1.000.000 USDC a otros bancos.",
          "Lunes a viernes antes de las 11:59 a. m.: llega el mismo día hábil. Después, fines de semana o festivos: el siguiente día hábil.",
        ],
        noDocumentado: ["La página no publica comisiones.", "No menciona Bre-B."],
        fuentes: [DECAF_BANCO],
      },
      {
        nombre: "Meru → Bre-B o transferencia",
        continuasEn: "Meru",
        pasos: ["Pasa tus USDC de Stellar a Meru.", "En Meru, retira por Bre-B o por transferencia a tu banco."],
        condiciones: [
          "Tabla de tarifas de Meru: recibir USDC de Stellar 1 % + 1 USD.",
          "Retiro por Bre-B (Colombia): 1.500 COP. Transferencia (Colombia): 1 % + 1,5 USD.",
          "Meru dice que la tarifa exacta se muestra en la app antes de confirmar y que puede cambiar.",
        ],
        noDocumentado: ["La tabla no publica montos mínimos ni tiempos para Colombia."],
        fuentes: [MERU_TARIFAS],
      },
    ],
  },
  {
    id: "billetera",
    titulo: "En otra billetera digital",
    icono: "📲",
    opciones: [
      {
        nombre: "Enviar desde Mi Plata",
        continuasEn: null,
        pasos: ["Pide a la persona su código para recibir (dirección pública, empieza con G).", "En Mi Plata toca «Enviar a alguien» y revisa antes de confirmar."],
        condiciones: [
          "Funciona de verdad, pero en la red de pruebas (Testnet): solo entre billeteras de esa red.",
          "La otra billetera debe aceptar dólares digitales (USDC).",
        ],
        noDocumentado: ["No hemos probado enviar a Varial, Meru o Decaf: esas apps manejan dinero real en la red principal."],
        fuentes: [],
      },
    ],
  },
];
