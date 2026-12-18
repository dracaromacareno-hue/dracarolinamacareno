/**
 * Master pricing, single source of truth across the site.
 *
 * Reference values (Medellín + USA) come from /dental-tourism-colombia,
 * which is the public canonical page used in partnerships (CurePay,
 * Dental Partner) and consumer-facing comparison tables.
 *
 * Per-country averages for Canada, Panama, Dominican Republic, Spain
 * and Chile are derived from the May 2026 competitive analysis
 * (PROYECTOS-CAROLINA/web/seo/ANALISIS-COMPETITIVO-PRECIOS-2026-05-20.md).
 *
 * Used by:
 * - components/SavingsCalculator.tsx (interactive USA-vs-Medellín tool)
 * - public/llms.txt (AI search ground truth, needs manual re-sync when
 *   this file changes)
 * - Schemas (Offer / hasOfferCatalog) when applicable
 *
 * Pricing is in USD across the board because international patients
 * shop in USD regardless of their home currency.
 */

export type PricingRange = { min: number; max: number };

export type Country =
  | 'medellin'
  | 'usa'
  | 'canada'
  | 'panama'
  | 'rd'
  | 'puerto_rico'
  | 'spain'
  | 'chile';

export type ProcedureId =
  | 'single-implant'
  | 'all-on-4'
  | 'all-on-6'
  | 'zygomatic'
  | 'veneer-single'
  | 'smile-design'
  | 'crown'
  | 'full-mouth'
  | 'overdenture-2-implants'
  | 'endo-post-crown'
  | 'sinus-lift';

export type Procedure = {
  id: ProcedureId;
  label: { es: string; en: string };
  shortPitch: { es: string; en: string };
  prices: Partial<Record<Country, PricingRange>>;
  /**
   * Medellín se muestra como «Desde $X» (con el mínimo) en vez de un rango. Para
   * procedimientos cuyo valor depende del material y del número de piezas, donde un
   * rango parecería tener techo. 12-nov-2026.
   */
  medellinDesde?: boolean;
};

export const PROCEDURES: Procedure[] = [
  {
    id: 'single-implant',
    label: {
      es: 'Implante unitario (titanio o zirconio + corona)',
      en: 'Single dental implant (titanium or zirconia + crown)',
    },
    shortPitch: {
      es: 'Implante Straumann / Neodent / DioImplant + corona definitiva incluida. Desde $5.500.000 COP (unos USD 1.750). El valor exacto depende del análisis clínico (estado del hueso), del sistema de implante y del material de la corona.',
      en: 'Straumann / Neodent / DioImplant implant + final crown included. From COP $5,500,000 (about USD 1,750). The exact figure depends on the clinical assessment (bone condition), the implant system and the crown material.',
    },
    /*
     * 17-dic-2026: el piso pasa a COP $5.500.000 (implante con su corona), dicho
     * por la dueña: «un solo implante con la corona está desde 5.500.000». En USD
     * se publica «desde 1,750», al dólar de casas de cambio ($3.150, 10-nov), el
     * mismo que usa el formulario de GHL de /implantes. Se quita el techo de
     * $2,100 (medellinDesde) por la regla de «desde». Lo de abajo es historia.
     *
     * 6-ago-2026: el piso sube de $1,200 a $1,500, confirmado por la dueña.
     *
     * El precio real del caso estándar es COP $6.000.000: COP $3.000.000 el
     * implante y COP $3.000.000 la corona de zirconio sobre implante (con
     * pilar). A TRM 3.100 son ~$1,935, que es lo que ya cubría el techo de
     * $2,000. El que no existía era el piso de $1,200: con el implante a
     * ~$968 y la corona a ~$968 no hay forma de llegar ahí.
     *
     * $1,500 es el piso real, el de los casos donde se aplica descuento. Se
     * mantiene como "desde" porque es cierto, pero acompañado siempre de las
     * tres variables que lo mueven: hueso, sistema de implante y material de
     * la corona.
     *
     * Tabla completa en pesos, confirmada por la dueña el 6-ago-2026:
     *
     *   Implante de titanio                       COP $3.000.000  ~$968
     *   Implante de zirconio (sin metal)          COP $3.500.000  ~$1,129
     *   Corona de zirconio SOBRE IMPLANTE         COP $3.000.000  ~$968
     *   Corona de zirconio sobre diente natural   COP $2.500.000  ~$806
     *
     * Los dos casos completos que definen el rango publicado:
     *   titanio  + corona = COP $6.000.000 = ~$1,935
     *   zirconio + corona = COP $6.500.000 = ~$2,097
     *
     * OJO, no confundir las dos coronas. La diferencia de COP $500.000 no es
     * arbitraria: es el costo de los ADITAMENTOS que necesita el implante
     * (pilar y tornillo de fijación, piezas de precisión del mismo fabricante
     * del implante) y que un diente natural no lleva. Vale la pena explicarlo
     * al paciente en vez de esconderlo: justifica el sobrecosto.
     * La corona sobre diente natural es el procedimiento `crown`, desde $700 (12-nov-2026).
     *
     * Cigomáticos y subperiósticos NO entran en este rango, van aparte.
     *
     * Historia previa (20-jul-2026): antes de esto los valores eran $1,000
     * titanio y $1,200 zirconio, también mal, y el mínimo quedaba por debajo
     * del propio rango publicado.
     */
    medellinDesde: true,
    prices: {
      // Techo $2,100: el caso de implante de ZIRCONIO (COP $3.500.000) más
      // corona de zirconio sobre implante (COP $3.000.000) suma COP $6.500.000,
      // que a TRM 3.100 son ~$2,097. Con el techo anterior de $2,000 ese caso
      // se salía del rango publicado.
      // 17-dic-2026: piso 1750 (COP $5.500.000); el techo ya no se muestra.
      medellin: { min: 1750, max: 2100 },
      usa: { min: 3500, max: 6000 },
      canada: { min: 2200, max: 4400 },
      panama: { min: 1500, max: 2500 },
      rd: { min: 800, max: 1400 },
      puerto_rico: { min: 2800, max: 4500 },
      spain: { min: 1800, max: 2800 },
      chile: { min: 2000, max: 3500 },
    },
  },
  {
    id: 'all-on-4',
    label: {
      es: 'All-on-4 (arcada completa, 4 implantes + prótesis fija)',
      en: 'All-on-4 (full arch, 4 implants + fixed prosthetic)',
    },
    shortPitch: {
      es: 'Dientes fijos el mismo día, desde $10.000 USD por arcada con prótesis definitiva híbrida en acrílico, y desde $13.000 en zirconio, que tiene varias opciones. El valor incluye los 4 implantes, la regeneración ósea o la elevación de seno maxilar cuando el caso lo necesita, la prótesis temporal fija que se usa durante la cicatrización y la definitiva.',
      en: 'Fixed teeth the same day, from $10,000 USD per arch with a definitive hybrid acrylic prosthesis, and from $13,000 in zirconia, which comes in several options. The price includes the 4 implants, bone grafting or a sinus lift when the case needs it, the fixed temporary prosthesis worn during healing, and the definitive one.',
    },
    // 25-ago-2026: el piso baja de 12.000 a 10.000, confirmado por la dueña.
    //
    // De dónde salía el 12.000: el comentario anterior tomaba como referencia
    // los precios de CurePay / Dental Partner ($13K acrílico, $15K zirconio).
    // Esos son socios que cobran COMISIÓN por paciente, así que sus precios son
    // más altos por definición. El sitio es el canal directo, sin comisión: si
    // publica el precio del socio queda más caro que su propio canal caro, que
    // es exactamente al revés de lo que conviene.
    //
    // Lo que la dueña cotiza de verdad, por arcada:
    //   desde $10.000  con prótesis definitiva híbrida en ACRÍLICO
    //   desde $13.000  con prótesis en ZIRCONIO (hay varias opciones)
    //
    // Y ese piso YA INCLUYE los 4 implantes, la regeneración ósea o la
    // elevación de seno maxilar si el caso lo pide, la prótesis temporal fija
    // de la cicatrización y la definitiva. Quien cotiza $6.000 casi nunca
    // incluye injerto ni elevación de seno: por eso el rango tiene que ir
    // SIEMPRE acompañado de qué cubre, o el paciente compara peras con manzanas.
    // 4-dic-2026: la dueña confirmó «desde 10.000 acrílico / desde 13.000 zirconio».
    // La calculadora mostraba «$10,000–$16,000»: se muestra solo el piso, con «Desde».
    medellinDesde: true,
    prices: {
      medellin: { min: 10000, max: 16000 },
      usa: { min: 25000, max: 35000 },
      canada: { min: 18000, max: 30000 },
      panama: { min: 14000, max: 22000 },
      rd: { min: 8000, max: 15000 },
      puerto_rico: { min: 20000, max: 32000 },
      spain: { min: 14000, max: 22000 },
      chile: { min: 14000, max: 22000 },
    },
  },
  {
    id: 'all-on-6',
    label: {
      es: 'All-on-6 (arcada completa, 6 implantes + prótesis fija)',
      en: 'All-on-6 (full arch, 6 implants + fixed prosthetic)',
    },
    shortPitch: {
      es: 'Más estabilidad para casos de mayor fuerza masticatoria o de más pérdida ósea. Seis implantes por arcada, desde $14.000 USD. Dos implantes más no son solo dos implantes: suelen implicar más regeneración ósea y más aditamentos, tanto para la prótesis temporal como para la definitiva, y ahí está la diferencia de valor.',
      en: 'Greater stability for heavy bite force or more advanced bone loss. Six implants per arch, from $14,000 USD. Two extra implants are not just two implants: they usually mean more bone grafting and more abutments and components, for both the temporary and the definitive prosthesis, and that is where the difference in price comes from.',
    },
    // 25-ago-2026: el techo baja de 22.000 a 20.000, confirmado por la dueña.
    // Los 22.000 eran 68 millones de pesos, que no corresponde a ningún caso
    // real: venían del mismo inflado de CurePay / Dental Partner que se quitó
    // del All-on-4.
    //
    // Por qué sube respecto al All-on-4 y no es solo el costo de dos implantes:
    // seis implantes suelen implicar más regeneración ósea, y más aditamentos
    // en las dos prótesis, la temporal y la definitiva. Explicarlo importa,
    // porque si no el paciente lee la diferencia como un sobreprecio.
    prices: {
      medellin: { min: 14000, max: 20000 },
      usa: { min: 30000, max: 45000 },
      canada: { min: 22000, max: 35000 },
      panama: { min: 16000, max: 25000 },
      rd: { min: 10000, max: 18000 },
      puerto_rico: { min: 24000, max: 38000 },
      spain: { min: 16000, max: 25000 },
      chile: { min: 16000, max: 25000 },
    },
  },
  {
    id: 'zygomatic',
    label: {
      es: 'Implantes cigomáticos con prótesis fija ZR',
      en: 'Zygomatic implants with fixed ZR prosthetic',
    },
    shortPitch: {
      es: 'Para pacientes con pérdida ósea severa a quienes les dijeron "no puedes tener implantes". Incluye prótesis fija de zirconio.',
      en: 'For patients with severe bone loss told "you cannot have implants." Includes the fixed zirconia prosthetic.',
    },
    // CurePay / Dental Partner reference: 4 zygomatic implants + fixed
    // zirconia prosthetic = $25,000. Range extended to capture more
    // complex cases (e.g. bilateral, additional grafting).
    prices: {
      medellin: { min: 16000, max: 25000 },
      usa: { min: 40000, max: 70000 },
      canada: { min: 30000, max: 50000 },
      panama: { min: 18000, max: 28000 },
      // RD has very limited certified specialists, omit to avoid misleading
      // a Dominican Republic user that we compete on price for this one.
      puerto_rico: { min: 28000, max: 45000 },
      spain: { min: 20000, max: 35000 },
      chile: { min: 20000, max: 35000 },
    },
  },
  {
    id: 'veneer-single',
    label: {
      es: 'Carilla cerámica (por diente)',
      en: 'Ceramic veneer (per tooth)',
    },
    shortPitch: {
      es: 'Carillas cerámicas hechas a mano por ceramista experta, no fresadas en masa. Laboratorio premium.',
      en: 'Hand-layered ceramic veneers by a master ceramist, not mass-milled. Premium lab.',
    },
    // CurePay reference: $900/unit (premium ceramic, master ceramist).
    // Range starts at $550 for simpler cases / lower-complexity teeth.
    prices: {
      medellin: { min: 550, max: 900 },
      usa: { min: 1500, max: 2500 },
      canada: { min: 1100, max: 1800 },
      panama: { min: 500, max: 900 },
      rd: { min: 300, max: 600 },
      puerto_rico: { min: 1200, max: 2000 },
      spain: { min: 800, max: 1400 },
      chile: { min: 700, max: 1200 },
    },
  },
  {
    id: 'smile-design',
    label: {
      es: 'Diseño de sonrisa por arco (10 carillas en cerámica)',
      en: 'Smile design per arch (10 ceramic veneers)',
    },
    shortPitch: {
      es: 'Diseño de sonrisa por arco, 10 dientes, con todo el proceso planificado en digital, sea en cerámica o en resina. Las carillas hechas en laboratorio son la mejor opción: mejor acabado y pulido, más resistentes, sellan mejor, reducen el riesgo de fractura y son más precisas. En resina inyectada o fresable de laboratorio desde $4.800 USD, y en cerámica de disilicato desde $6.500. También es viable la resina compuesta directa hecha en boca, desde $1.600, que es estética pero menos resistente.',
      en: 'Smile design per arch, 10 teeth, with the whole process planned digitally, in ceramic or in composite. Lab-made veneers are the better option: a finer finish and polish, more resistant, they seal better, they lower the risk of fracture and they are more precise. From $4,800 USD in lab-made injected or milled composite, and from $6,500 in lithium disilicate ceramic. Direct chairside composite is also a viable option, from $1,600, aesthetic but less resistant.',
    },
    // 2-ago-2026: precios reales confirmados por la dueña, USD a TRM 3.100.
    // El piso baja de 5.500 a 4.800 porque la resina inyectada ($15.000.000)
    // equivale a ~$4.840 y quedaba por debajo del mínimo publicado. La resina
    // directa ($5.000.000, ~$1.610) NO entra en el rango: es una opción de
    // entrada que la dueña casi no ofrece por resistencia y cambio de color,
    // así que meterla en el mínimo distorsionaría la comparativa internacional.
    // Va nombrada en shortPitch para que exista sin arrastrar el rango.
    //
    // 25-ago-2026: el TECHO baja de 8.500 a 6.500, confirmado por la dueña.
    //
    // Los $8.500 eran 26,4 millones de pesos y no correspondían a ningún caso:
    // el material más caro es la cerámica de disilicato, $20.000.000, o sea
    // ~$6.450. Es el mismo inflado que tenía el All-on-4, y viene del mismo
    // sitio, los precios de referencia de los socios con comisión.
    //
    // El RANGO PUBLICADO describe las carillas hechas en LABORATORIO, que es
    // lo que la dueña recomienda: resina inyectada o fresable desde $4.800
    // ($15.000.000) y cerámica de disilicato desde $6.500 ($20.000.000).
    //
    // La resina compuesta DIRECTA hecha en boca, $5.000.000 (~$1.610), es una
    // opción viable y estética que va nombrada en shortPitch, pero NO entra en
    // el rango: metida en el mínimo distorsiona la comparativa internacional,
    // porque las tablas contra EE.UU. y Puerto Rico comparan carillas
    // cerámicas y ahí tiene que ir el precio de cerámica, no el de resina.
    //
    // Por qué el laboratorio vale lo que vale, y hay que decirlo donde está el
    // precio: mejor acabado y pulido, más resistencia, mejor sellado, menor
    // riesgo de fractura y más precisión. Todo el proceso es digital en los dos
    // materiales.
    //
    // Referencia en pesos de la escalera, para no volver a calcularla mal:
    // resina directa en boca $5.000.000, resina inyectada o fresable de
    // laboratorio $15.000.000, cerámica de disilicato $20.000.000 por arco de
    // 10 carillas. Ojo con el efecto de volumen: diez carillas cerámicas
    // sueltas serían $25.000.000 (10 × $2.500.000), y el arco completo son
    // $20.000.000, o sea 20% menos por planificar la sonrisa entera.
    //
    // ⚠️ El microdiseño en resina directa lleva diseño digital pero NO prueba
    // en boca. El ensayo previo existe cuando son carillas en cerámica. No
    // mezclar las dos cosas en un texto público.
    // 12-nov-2026, aprobado por la Dra. («aproximadamente desde»): el rango 4.800–6.500
    // mezclaba resina de laboratorio y cerámica y parecía tener techo. Los países se comparan
    // en cerámica, así que Medellín va como cerámica «desde $6,500». La resina de
    // laboratorio, desde $4.800, queda nombrada en shortPitch. El ahorro se calcula sobre
    // 6.500, que es lo conservador. Igual que en las tablas de /smile-makeover-colombia y
    // /dental-tourism-colombia.
    medellinDesde: true,
    prices: {
      medellin: { min: 6500, max: 6500 },
      usa: { min: 15000, max: 25000 },
      canada: { min: 11000, max: 18000 },
      panama: { min: 5000, max: 9000 },
      rd: { min: 3000, max: 6000 },
      puerto_rico: { min: 12000, max: 20000 },
      spain: { min: 8000, max: 14000 },
      chile: { min: 7000, max: 12000 },
    },
  },
  {
    id: 'crown',
    label: {
      es: 'Corona de zirconio (por diente)',
      en: 'Zirconia crown (per tooth)',
    },
    shortPitch: {
      es: 'Zirconio fresado CAD/CAM en laboratorio premium.',
      en: 'CAD/CAM milled zirconia from a premium lab.',
    },
    // 12-nov-2026: el piso sube de $500 a $700, confirmado por la dueña ("500 no",
    // "desde 700"). En pesos es COP $2.500.000 (corona sobre diente natural). Techo $900
    // (referencia CurePay). En el sitio siempre con "desde".
    prices: {
      medellin: { min: 700, max: 900 },
      usa: { min: 1500, max: 2500 },
      canada: { min: 1400, max: 2000 },
      panama: { min: 700, max: 1200 },
      rd: { min: 500, max: 700 },
      puerto_rico: { min: 1300, max: 1900 },
      spain: { min: 700, max: 1200 },
      chile: { min: 700, max: 1100 },
    },
  },
  {
    id: 'full-mouth',
    label: {
      es: 'Rehabilitación oral completa',
      en: 'Full mouth rehabilitation',
    },
    shortPitch: {
      es: 'Reconstrucción total de la boca: implantes + prótesis + restauraciones. Planificación digital 3D.',
      en: 'Total mouth reconstruction: implants + prosthetics + restorations. 3D digital planning.',
    },
    prices: {
      medellin: { min: 12000, max: 25000 },
      usa: { min: 40000, max: 80000 },
      canada: { min: 30000, max: 55000 },
      panama: { min: 14000, max: 30000 },
      rd: { min: 10000, max: 20000 },
      puerto_rico: { min: 32000, max: 65000 },
      spain: { min: 18000, max: 35000 },
      chile: { min: 18000, max: 32000 },
    },
  },
  {
    id: 'overdenture-2-implants',
    label: {
      es: 'Sobredentadura sobre 2 implantes',
      en: 'Overdenture on 2 implants',
    },
    shortPitch: {
      es: 'Prótesis removible estabilizada por 2 implantes. Alternativa económica al All-on-4 para arcada inferior.',
      en: 'Removable prosthetic stabilized by 2 implants. Affordable alternative to All-on-4 for the lower arch.',
    },
    // CurePay reference: $4,500. Range allows for material upgrades.
    prices: {
      medellin: { min: 4000, max: 5500 },
      usa: { min: 8000, max: 14000 },
      canada: { min: 7000, max: 12000 },
      panama: { min: 5000, max: 8000 },
      rd: { min: 3500, max: 5500 },
      puerto_rico: { min: 7500, max: 12000 },
      spain: { min: 5000, max: 9000 },
      chile: { min: 5000, max: 8500 },
    },
  },
  {
    id: 'endo-post-crown',
    label: {
      es: 'Endodoncia + perno + corona (rescate de diente)',
      en: 'Endodontic treatment + post + crown (tooth rescue)',
    },
    shortPitch: {
      es: 'Recuperación completa de un diente con caries profunda o fractura. Endodoncia con microscopio + perno + corona definitiva.',
      en: 'Complete recovery of a deeply damaged or fractured tooth. Microscope endodontics + post + definitive crown.',
    },
    // CurePay reference: $1,500 for the full package.
    prices: {
      medellin: { min: 1200, max: 1800 },
      usa: { min: 3500, max: 5500 },
      canada: { min: 2500, max: 4000 },
      panama: { min: 1500, max: 2500 },
      rd: { min: 900, max: 1500 },
      puerto_rico: { min: 2800, max: 4500 },
      spain: { min: 1500, max: 2500 },
      chile: { min: 1400, max: 2200 },
    },
  },
  {
    id: 'sinus-lift',
    label: {
      es: 'Elevación de seno maxilar (injerto óseo)',
      en: 'Sinus lift (bone graft)',
    },
    shortPitch: {
      es: 'Cirugía pre-implantes para reconstruir hueso en el maxilar superior. Se cotiza por lado.',
      en: 'Pre-implant surgery to rebuild bone in the upper jaw. Quoted per side.',
    },
    // CurePay reference: $1,000 per side.
    prices: {
      medellin: { min: 900, max: 1500 },
      usa: { min: 2500, max: 5000 },
      canada: { min: 2000, max: 4000 },
      panama: { min: 1200, max: 2200 },
      rd: { min: 800, max: 1500 },
      puerto_rico: { min: 2200, max: 4000 },
      spain: { min: 1200, max: 2500 },
      chile: { min: 1200, max: 2200 },
    },
  },
];

export const COUNTRY_LABELS: Record<Country, { es: string; en: string; flag: string }> = {
  medellin: { es: '🇨🇴 Medellín, Colombia', en: '🇨🇴 Medellín, Colombia', flag: '🇨🇴' },
  usa: { es: '🇺🇸 Estados Unidos', en: '🇺🇸 United States', flag: '🇺🇸' },
  canada: { es: '🇨🇦 Canadá', en: '🇨🇦 Canada', flag: '🇨🇦' },
  panama: { es: '🇵🇦 Panamá', en: '🇵🇦 Panama', flag: '🇵🇦' },
  rd: { es: '🇩🇴 República Dominicana', en: '🇩🇴 Dominican Republic', flag: '🇩🇴' },
  puerto_rico: { es: '🇵🇷 Puerto Rico', en: '🇵🇷 Puerto Rico', flag: '🇵🇷' },
  spain: { es: '🇪🇸 España', en: '🇪🇸 Spain', flag: '🇪🇸' },
  chile: { es: '🇨🇱 Chile', en: '🇨🇱 Chile', flag: '🇨🇱' },
};

/** Country pricing notes, shown to the visitor when their country has
 *  special competitive context (e.g. RD has lower prices, Carolina sells
 *  on specialization rather than price). */
export const COUNTRY_NOTES: Partial<Record<Country, { es: string; en: string }>> = {
  rd: {
    es: 'Nota: en República Dominicana hay clínicas con precios muy bajos. La diferencia de la Dra. Carolina es la trayectoria (17+ años, 3.500+ pacientes), la especialización en casos complejos (cigomáticos y subperiósticos) y la tecnología premium.',
    en: 'Note: dental tourism in the Dominican Republic offers very low prices. Dr. Carolina differentiates through experience (17+ years, 3,500+ patients), specialization in complex cases (zygomatic and subperiosteal implants), and premium technology.',
  },
};

/**
 * TRM con la que se convirtieron los precios en pesos a dólares.
 *
 * Estaba como comentario suelto en la línea del diseño de sonrisa, así que era
 * una dependencia invisible: los valores en USD de todo el archivo se
 * calcularon una vez con esta tasa y nada avisa cuando deja de ser cierta.
 *
 * Y se mueve mucho. Entre mayo y agosto de 2026 el dólar pasó de ~4.000 a
 * ~3.050 pesos, un 24%. Un precio en USD calculado a 4.000 hoy estaría un 30%
 * por debajo de lo que de verdad cobra el consultorio.
 *
 * REGLA: si cambias esta constante, hay que recalcular los USD de PROCEDURES y
 * volver a sincronizar `public/llms.txt` y los precios escritos a mano en
 * `lib/blog-posts.ts` y en las páginas. No hay nada automático.
 */
export const TRM_REFERENCIA = 3100;
/** Última vez que la dueña verificó la tasa. Confirmada en 3.100 el 6-ago-2026. */
export const TRM_ACTUALIZADA = '2026-08-06';

/**
 * Aviso que acompaña a CUALQUIER precio publicado, en la web y fuera de ella.
 *
 * Por qué existe: un precio suelto en una página de salud es una promesa. El
 * valor real depende del análisis clínico, de la opción de tratamiento y del
 * material, y el equivalente en dólares depende además de una tasa de cambio
 * que se mueve a diario. Sin el aviso, la paciente llega a la valoración con
 * una cifra en la cabeza y cualquier diferencia se siente como un cambio de
 * precio, aunque el precio nunca haya cambiado.
 *
 * Usar también al enviar precios a directorios (TourSalud, Dental Departures,
 * Doctoralia) y al Perfil de Empresa. La versión corta es para tarjetas y
 * tablas; la larga para el pie de una página de precios.
 */
export const PRICE_DISCLAIMER = {
  short: {
    es: 'El valor exacto depende del análisis clínico, de la opción de tratamiento y del material elegido, y se entrega por escrito después de la valoración.',
    en: 'The exact figure depends on the clinical assessment, the treatment option and the material chosen, and is given in writing after the evaluation.',
  },
  /*
   * El aviso NO habla de la tasa de cambio, por decisión de la dueña
   * (6-ago-2026). Se publican los valores y ya.
   *
   * El razonamiento es bueno: lo que de verdad protege al paciente y a la
   * consulta es el PRESUPUESTO POR ESCRITO que se entrega tras la valoración,
   * no una advertencia en la página. Y una nota sobre la TRM en una página de
   * salud añade ruido justo donde el paciente está decidiendo.
   *
   * La TRM sigue viviendo en `TRM_REFERENCIA`, que es documentación interna:
   * cuando el dólar se mueva de forma significativa se recalculan los USD de
   * PROCEDURES y se resincronizan `public/llms.txt`, `lib/blog-posts.ts` y las
   * páginas. No es automático y por eso la constante lleva su fecha.
   */
  long: {
    es: 'Estos son rangos de referencia, no un presupuesto. El valor exacto de tu tratamiento depende del análisis clínico (estado del hueso, encía y dientes remanentes), de la opción de tratamiento que elijas entre las que sean viables para tu caso, y del material seleccionado. Tu presupuesto se define después de la valoración y se entrega por escrito.',
    en: 'These are reference ranges, not a quote. The exact figure for your treatment depends on the clinical assessment (condition of bone, gums and remaining teeth), on which of the viable treatment options you choose, and on the material selected. Your quote is defined after the evaluation and delivered in writing.',
  },
} as const;

export function formatUSD(n: number, locale: 'es' | 'en' = 'en'): string {
  return `$${n.toLocaleString(locale === 'es' ? 'es-CO' : 'en-US')}`;
}

export function formatDesde(range: PricingRange | undefined, locale: 'es' | 'en' = 'en'): string {
  if (!range) return locale === 'es' ? 'A consultar' : 'On request';
  return `${locale === 'es' ? 'Desde' : 'From'} ${formatUSD(range.min, locale)} USD`;
}

export function formatRange(range: PricingRange | undefined, locale: 'es' | 'en' = 'en'): string {
  if (!range) return locale === 'es' ? 'A consultar' : 'On request';
  // 12-nov-2026: con « USD». En español «$6.500» se lee como pesos colombianos.
  return `${formatUSD(range.min, locale)}–${formatUSD(range.max, locale)} USD`;
}

export function averagePrice(range: PricingRange | undefined): number | null {
  if (!range) return null;
  return Math.round((range.min + range.max) / 2);
}

export function calculateSavings(
  procedure: Procedure,
  fromCountry: Country,
): { savings: number; savingsPct: number } | null {
  if (fromCountry === 'medellin') return null;
  const sourceAvg = averagePrice(procedure.prices[fromCountry]);
  const mdeAvg = averagePrice(procedure.prices.medellin);
  if (!sourceAvg || !mdeAvg) return null;
  const savings = Math.round(sourceAvg - mdeAvg);
  const savingsPct = Math.round((1 - mdeAvg / sourceAvg) * 100);
  return { savings, savingsPct };
}
