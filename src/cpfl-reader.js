const pdfWorkerUrl = new URL(
  "../node_modules/pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).href;

const categories = {
  client: "Dados do cliente",
  bill: "Dados da fatura",
  consumption: "Consumo",
  solar: "Energia solar e compensação",
  history: "Histórico de consumo",
  financial: "Valores financeiros",
  other: "Outros dados identificados",
};
const labels = {
  holderName: "Titular da conta",
  taxId: "CPF/CNPJ",
  installationNumber: "Número da instalação",
  customerCode: "Código do cliente",
  address: "Endereço da unidade consumidora",
  distributor: "Distribuidora",
  invoiceNumber: "Número da fatura",
  barcode: "Código de barras",
  issueDate: "Data de emissão",
  dueDate: "Data de vencimento",
  previousReadDate: "Data da leitura anterior",
  currentReadDate: "Data da leitura atual",
  nextReadDate: "Data da próxima leitura",
  reference: "Competência",
  billedConsumption: "Consumo faturado",
  billingDays: "Dias faturados",
  dailyAverage: "Média diária",
  previousReading: "Leitura anterior",
  currentReading: "Leitura atual",
  multiplier: "Fator multiplicador",
  injectedEnergy: "Energia injetada",
  compensatedEnergy: "Energia compensada",
  solarCredits: "Créditos de energia",
  creditBalance: "Saldo de créditos",
  tusdConsumption: "Consumo TUSD",
  teConsumption: "Consumo TE",
  totalAmount: "Total da conta CPFL",
  tariff: "Tarifa de energia",
  tusdRate: "Tarifa TUSD",
  teRate: "Tarifa TE",
  taxes: "Impostos e contribuições",
  publicLighting: "Iluminação pública",
  tariffFlag: "Bandeira tarifária",
  otherCharges: "Outros encargos",
  history: "Histórico apresentado",
};
const categoryOf = {
  holderName: "client",
  taxId: "client",
  installationNumber: "client",
  customerCode: "client",
  address: "client",
  distributor: "bill",
  invoiceNumber: "bill",
  barcode: "bill",
  issueDate: "bill",
  dueDate: "bill",
  previousReadDate: "bill",
  currentReadDate: "bill",
  nextReadDate: "bill",
  reference: "bill",
  billedConsumption: "consumption",
  billingDays: "consumption",
  dailyAverage: "consumption",
  previousReading: "consumption",
  currentReading: "consumption",
  multiplier: "consumption",
  injectedEnergy: "solar",
  compensatedEnergy: "solar",
  solarCredits: "solar",
  creditBalance: "solar",
  tusdConsumption: "consumption",
  teConsumption: "consumption",
  totalAmount: "financial",
  tariff: "financial",
  tusdRate: "financial",
  teRate: "financial",
  taxes: "financial",
  publicLighting: "financial",
  tariffFlag: "financial",
  otherCharges: "financial",
  history: "history",
};
const units = {
  billedConsumption: "kWh",
  dailyAverage: "kWh/dia",
  previousReading: "kWh",
  currentReading: "kWh",
  injectedEnergy: "kWh",
  compensatedEnergy: "kWh",
  solarCredits: "kWh",
  creditBalance: "kWh",
  tusdConsumption: "kWh",
  teConsumption: "kWh",
  totalAmount: "R$",
  tariff: "R$/kWh",
  tusdRate: "R$/kWh",
  teRate: "R$/kWh",
  taxes: "R$",
  publicLighting: "R$",
  tariffFlag: "R$",
  otherCharges: "R$",
};
const mapping = {
  reference: "reference",
  dueDate: "dueDate",
  previousReadDate: "previousReadDate",
  currentReadDate: "currentReadDate",
  nextReadDate: "nextReadDate",
  previousReading: "previousReading",
  currentReading: "currentReading",
  multiplier: "multiplier",
  billedConsumption: "measuredConsumption",
  injectedEnergy: "injectedEnergy",
  tusdConsumption: "tusdConsumption",
  teConsumption: "teConsumption",
  taxes: "taxes",
  publicLighting: "publicLighting",
  tariffFlag: "tariffFlag",
  otherCharges: "otherCharges",
};

export const DEFAULT_TSP_TARIFF = 0.918954;
export const DEFAULT_DEMAND_SHARE = 208.76;

const clean = (s) =>
  String(s || "")
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+/g, " ")
    .trim();
const digits = (s) => String(s || "").replace(/\D/g, "");
const brNumber = (value) => {
  let raw = String(value || "")
    .replace(/[^\d.,-]/g, "")
    .trim();
  if (!raw) return "";
  const negative = raw.endsWith("-") || raw.startsWith("-");
  raw = raw.replace(/-/g, "");
  const normalized = raw.includes(",")
    ? raw.replace(/\./g, "").replace(",", ".")
    : raw;
  const parsed = Number(normalized) * (negative ? -1 : 1);
  return Number.isFinite(parsed) ? String(parsed) : "";
};
const isoDate = (value) => {
  const match = String(value || "").match(
    /(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/,
  );
  if (!match) return "";
  let [, d, m, y] = match;
  if (y.length === 2) y = `20${y}`;
  return `${y.padStart(4, "0")}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
};
const reference = (value) => {
  const text = String(value || "").toLowerCase(),
    year = (value) => (value.length === 2 ? `20${value}` : value);
  const numeric = text.match(/(0?[1-9]|1[0-2])[\/.-]((?:20)?\d{2})/);
  if (numeric) return `${year(numeric[2])}-${numeric[1].padStart(2, "0")}`;
  const months = {
    jan: "01",
    fev: "02",
    mar: "03",
    abr: "04",
    mai: "05",
    jun: "06",
    jul: "07",
    ago: "08",
    set: "09",
    out: "10",
    nov: "11",
    dez: "12",
  };
  const named = text.match(
    /(jan(?:eiro)?|fev(?:ereiro)?|mar(?:ço|co)?|abr(?:il)?|mai(?:o)?|jun(?:ho)?|jul(?:ho)?|ago(?:sto)?|set(?:embro)?|out(?:ubro)?|nov(?:embro)?|dez(?:embro)?)[\s\/.-]*((?:20)?\d{2})/,
  );
  return named
    ? `${year(named[2])}-${months[named[1].slice(0, 3).replace("ç", "c")]}`
    : "";
};
const first = (pages, patterns, transform = clean) => {
  for (let p = 0; p < pages.length; p++) {
    for (const pattern of patterns) {
      const match = pages[p].match(pattern);
      if (match?.[1]) {
        const value = transform(match[1]);
        if (value !== "") return { value, page: p + 1 };
      }
    }
  }
  return { value: "", page: null };
};

const defaultOperationPatterns = [
  /^Consumo (?:Fora\s+)?Ponta\b.*\bTUSD\b/i,
  /^Adicional Band(?:eira)?\s+\S+\s+(?:Ponta|FPonta)\b/i,
  /^Uso Sist Distr Gera[çc][ãa]o\b/i,
  /^Consumo Reativo Exc (?:Ponta|Fora Ponta)\b/i,
  /^Demanda \[kW\]\s*-\s*TUSD\b/i,
];
const operationSelected = (description) =>
  defaultOperationPatterns.some((pattern) => pattern.test(description));
const operationLine = /^(.+?\b[A-Z]{3}\/\d{2,4})\s+(kWh|kW)\s+(.+)$/i;
const operationStarts =
  /^(?:Consumo Ponta|Consumo Fora Ponta|Consumo Uso Sistema\b|Consumo\s*-\s*TE\b|Cons Ponta|Cons FPonta|Adicional Band|Uso Sist Distr|Consumo Reativo|Demanda \[kW\]|Energia Atv|Energ Atv|Cred Adc Band)/i;
export function extractCpflOperationsFromPages(rawPages) {
  const lines = rawPages
      .flatMap((page) =>
        String(page || "")
          .split(/\r?\n/)
          .map(clean),
      )
      .filter(Boolean),
    operations = [];
  for (const line of lines) {
    if (!operationStarts.test(line)) continue;
    const match = line.match(operationLine);
    if (!match) continue;
    const description = match[1],
      unit = match[2],
      values = match[3]
        .split(/\s+/)
        .map(brNumber)
        .filter((value) => value !== "")
        .map(Number);
    if (!values.length) continue;
    const flag = /^(?:Adicional Band|Cred Adc Band)/i.test(description),
      quantity = flag ? 0 : Math.abs(values[0]),
      aneelTariff = flag ? 0 : values[1],
      taxedTariff = flag ? 0 : values[2],
      value = flag ? values[0] : values[3];
    if (!Number.isFinite(value)) continue;
    const selected = operationSelected(description),
      finalQuantity = Number.isFinite(quantity) ? quantity : 0;
    operations.push({
      description,
      unit,
      quantity: finalQuantity,
      aneelTariff: Number.isFinite(aneelTariff) ? aneelTariff : 0,
      taxedTariff: Number.isFinite(taxedTariff) ? taxedTariff : 0,
      value,
      selected,
    });
  }
  const pageOne = String(rawPages[0] || ""),
    summary = {
      distributorSubtotal: Number(
        brNumber(pageOne.match(/^Subtotal\s+([\d.,-]+)/im)?.[1]) || 0,
      ),
      distributorTotal: Number(
        brNumber(pageOne.match(/^Total Distribuidora\s+([\d.,-]+)/im)?.[1]) ||
          0,
      ),
      publicLighting: Number(
        brNumber(
          pageOne.match(
            /^Contribui[çc][ãa]o Custeio IP-CIP[^\n]*?\b[A-Z]{3}\/\d{2,4}[ \t]+(?:R\$[ \t]*)?([\d.,-]+)/im,
          )?.[1],
        ) || 0,
      ),
      distributorInvoiceTotal: Number(
        brNumber(
          pageOne.match(/^Total a Pagar[ \t]+([\d.,-]+)/im)?.[1] ??
          pageOne.match(/^\s*[A-Z]{3}\/20\d{2}[ \t]+\d{1,2}\/\d{1,2}\/20\d{2}[ \t]+R\$[ \t]*([\d.,-]+)/im)?.[1],
        ) || 0,
      ),
    };
  const billed = operations
    .filter((item) =>
      /^Consumo (?:Ponta|Fora Ponta|Uso Sistema)\b.*\bTUSD\b/i.test(item.description),
    )
    .reduce((sum, item) => sum + item.quantity, 0);
  return {
    operations,
    summary,
    measuredConsumption: Number(billed.toFixed(4)),
  };
}

function field(key, result, status = "identified") {
  return {
    key,
    label: labels[key],
    category: categoryOf[key] || "other",
    categoryLabel: categories[categoryOf[key] || "other"],
    value: result.value,
    unit: units[key] || "",
    page: result.page,
    status: result.value ? status : "unidentified",
    selected: Boolean(result.value && mapping[key]),
    target: mapping[key] || "",
  };
}
export function extractCpflFieldsFromPages(rawPages) {
  const pages = rawPages.map(clean),
    all = pages.join("\n"),
    found = [];
  const replace = (key, result, status = "identified", force = false) => {
    const item = found.find((entry) => entry.key === key);
    if (item && result?.value && (force || !item.value))
      Object.assign(item, {
        value: result.value,
        page: result.page,
        status,
        selected: Boolean(mapping[key]),
      });
  };
  found.push(
    field(
      "holderName",
      first(pages, [
        /(?:NOME DO CLIENTE|TITULAR|NOME)\s*[:\-]?\s*([^\n]{5,80})/i,
      ]),
    ),
  );
  found.push(
    field(
      "taxId",
      first(pages, [/(?:CPF|CNPJ)\s*[:\-]?\s*([\d.\/-]{11,20})/i], (v) =>
        v.trim(),
      ),
    ),
  );
  found.push(
    field(
      "installationNumber",
      first(pages, [
        /\b(?:N[ÚU]MERO DA (?:INSTALA[ÇC][ÃA]O|UC)|INSTALA[ÇC][ÃA]O|UNIDADE CONSUMIDORA|UC)\s*[:\-]?\s*((?=[A-Z0-9.-]*\d)[A-Z0-9.-]{4,30})/i,
      ]),
    ),
  );
  found.push(
    field(
      "customerCode",
      first(pages, [
        /(?:C[ÓO]DIGO DO CLIENTE|SEU C[ÓO]DIGO)\s*[:\-]?\s*([A-Z0-9.-]{4,30})/i,
      ]),
    ),
  );
  found.push(
    field(
      "address",
      first(pages, [
        /(?:ENDERE[ÇC]O(?: DA UNIDADE CONSUMIDORA)?)\s*[:\-]?\s*([^\n]{8,120})/i,
      ]),
    ),
  );
  found.push(
    field("distributor", {
      value: /\bCPFL\b/i.test(all)
        ? all.match(
            /CPFL\s+(PAULISTA|PIRATININGA|SANTA CRUZ|RGE|ENERGIA)?/i,
          )?.[0] || "CPFL"
        : "",
      page: /\bCPFL\b/i.test(all) ? 1 : null,
    }),
  );
  found.push(
    field(
      "invoiceNumber",
      first(pages, [
        /(?:N(?:OTA)?\.?\s*FISCAL|N[ÚU]MERO DA FATURA|FATURA)\s*(?:N[º°O.]*)?\s*[:\-]?\s*([A-Z0-9.-]{4,40})/i,
      ]),
    ),
  );
  found.push(
    field(
      "barcode",
      first(
        pages,
        [/(\d{11}\s+\d{1}\s+\d{11}\s+\d{1}\s+\d{11}\s+\d{1}\s+\d\s+\d{14})/],
        (v) => digits(v),
      ),
    ),
  );
  found.push(
    field(
      "issueDate",
      first(
        pages,
        [
          /(?:DATA DE EMISS[ÃA]O|EMISS[ÃA]O)\s*[:\-]?\s*(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})/i,
        ],
        isoDate,
      ),
    ),
  );
  found.push(
    field(
      "dueDate",
      first(
        pages,
        [
          /(?:DATA DE VENCIMENTO|VENCIMENTO|VENCE EM)\s*[:\-]?\s*(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})/i,
        ],
        isoDate,
      ),
    ),
  );
  found.push(
    field(
      "previousReadDate",
      first(
        pages,
        [
          /(?:DATA DA )?LEITURA ANTERIOR\s*[:\-]?\s*(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})/i,
        ],
        isoDate,
      ),
    ),
  );
  found.push(
    field(
      "currentReadDate",
      first(
        pages,
        [
          /(?:DATA DA )?LEITURA ATUAL\s*[:\-]?\s*(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})/i,
        ],
        isoDate,
      ),
    ),
  );
  found.push(
    field(
      "nextReadDate",
      first(
        pages,
        [
          /(?:PR[ÓO]XIMA LEITURA|DATA DA PR[ÓO]XIMA LEITURA)\s*[:\-]?\s*(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})/i,
        ],
        isoDate,
      ),
    ),
  );
  found.push(
    field(
      "reference",
      first(
        pages,
        [
          /(?:M[ÊE]S DE REFER[ÊE]NCIA|REFER[ÊE]NCIA|COMPET[ÊE]NCIA)\s*[:\-]?\s*([^\n]{4,25})/i,
        ],
        reference,
      ),
    ),
  );
  found.push(
    field(
      "billedConsumption",
      first(
        pages,
        [
          /(?:CONSUMO FATURADO|CONSUMO ATIVO|ENERGIA ATIVA FORNECIDA|CONSUMO DO M[ÊE]S)\s*(?:\([^)]+\))?\s*[:\-]?\s*([\d.,]+)\s*KWH/i,
        ],
        brNumber,
      ),
    ),
  );
  found.push(
    field(
      "billingDays",
      first(
        pages,
        [
          /(?:DIAS FATURADOS|N[ÚU]MERO DE DIAS|DIAS DE CONSUMO)\s*[:\-]?\s*(\d{1,3})/i,
        ],
        brNumber,
      ),
    ),
  );
  found.push(
    field(
      "previousReading",
      first(pages, [/LEITURA ANTERIOR\s*[:\-]?\s*([\d.,]+)/i], brNumber),
    ),
  );
  found.push(
    field(
      "currentReading",
      first(pages, [/LEITURA ATUAL\s*[:\-]?\s*([\d.,]+)/i], brNumber),
    ),
  );
  found.push(
    field(
      "multiplier",
      first(
        pages,
        [/(?:FATOR MULTIPLICADOR|MULTIPLICADOR)\s*[:\-]?\s*([\d.,]+)/i],
        brNumber,
      ),
    ),
  );
  found.push(
    field(
      "injectedEnergy",
      first(
        pages,
        [
          /(?:ENERGIA INJETADA|INJE[ÇC][ÃA]O)\s*(?:\([^)]+\))?\s*[:\-]?\s*([\d.,]+)\s*KWH/i,
        ],
        brNumber,
      ),
    ),
  );
  found.push(
    field(
      "compensatedEnergy",
      first(
        pages,
        [
          /(?:ENERGIA COMPENSADA|CONSUMO COMPENSADO)\s*(?:\([^)]+\))?\s*[:\-]?\s*([\d.,]+)\s*KWH/i,
        ],
        brNumber,
      ),
    ),
  );
  found.push(
    field(
      "solarCredits",
      first(
        pages,
        [
          /(?:CR[ÉE]DITOS? DE ENERGIA|CR[ÉE]DITO SOLAR)\s*[:\-]?\s*([\d.,]+)\s*KWH/i,
        ],
        brNumber,
      ),
    ),
  );
  found.push(
    field(
      "creditBalance",
      first(
        pages,
        [/(?:SALDO (?:ATUAL )?DE CR[ÉE]DITOS?)\s*[:\-]?\s*([\d.,]+)\s*KWH/i],
        brNumber,
      ),
    ),
  );
  found.push(
    field(
      "tusdConsumption",
      first(
        pages,
        [/(?:CONSUMO|ENERGIA).*?TUSD[^\n]{0,40}?([\d.,]+)\s*KWH/i],
        brNumber,
      ),
      "review",
    ),
  );
  found.push(
    field(
      "teConsumption",
      first(
        pages,
        [/(?:CONSUMO|ENERGIA).*?\bTE\b[^\n]{0,40}?([\d.,]+)\s*KWH/i],
        brNumber,
      ),
      "review",
    ),
  );
  found.push(
    field(
      "totalAmount",
      first(
        pages,
        [
          /(?:TOTAL A PAGAR|VALOR TOTAL|TOTAL DA FATURA)\s*[:\-]?\s*(?:R\$\s*)?([\d.,]+)/i,
        ],
        brNumber,
      ),
    ),
  );
  found.push(
    field(
      "tariff",
      first(
        pages,
        [
          /(?:TARIFA DE ENERGIA|TARIFA UNIT[ÁA]RIA)\s*[:\-]?\s*(?:R\$\s*)?([\d.,]+)/i,
        ],
        brNumber,
      ),
      "review",
    ),
  );
  found.push(
    field(
      "tusdRate",
      first(
        pages,
        [/TUSD[^\n]{0,50}?(?:R\$\s*)?([\d]+[,.]\d{3,6})/i],
        brNumber,
      ),
      "review",
    ),
  );
  found.push(
    field(
      "teRate",
      first(
        pages,
        [/\bTE\b[^\n]{0,50}?(?:R\$\s*)?([\d]+[,.]\d{3,6})/i],
        brNumber,
      ),
      "review",
    ),
  );
  found.push(
    field(
      "taxes",
      first(
        pages,
        [
          /(?:TOTAL DE TRIBUTOS|IMPOSTOS E CONTRIBUI[ÇC][ÕO]ES|TRIBUTOS)\s*[:\-]?\s*(?:R\$\s*)?([\d.,]+)/i,
        ],
        brNumber,
      ),
      "review",
    ),
  );
  found.push(
    field(
      "publicLighting",
      first(
        pages,
        [
          /(?:CONTRIB(?:UI[ÇC][ÃA]O)?\.? ILUM(?:INA[ÇC][ÃA]O)? P[ÚU]BLICA|CIP|COSIP)[^\n]{0,50}?(?:R\$\s*)?([\d.,]+)/i,
        ],
        brNumber,
      ),
    ),
  );
  found.push(
    field(
      "tariffFlag",
      first(
        pages,
        [/(?:BANDEIRA TARIF[ÁA]RIA)[^\n]{0,50}?(?:R\$\s*)?([\d.,]+)/i],
        brNumber,
      ),
      "review",
    ),
  );
  const summary = first(
    pages,
    [/\b([A-Z]{3}\/20\d{2}\s+\d{1,2}\/\d{1,2}\/\d{4}\s+R\$\s*[\d.,]+)/i],
    clean,
  );
  if (summary.value) {
    const match = summary.value.match(
      /([A-Z]{3}\/20\d{2})\s+(\d{1,2}\/\d{1,2}\/\d{4})\s+R\$\s*([\d.,]+)/i,
    );
    replace("reference", { value: reference(match?.[1]), page: summary.page }, "identified", true);
    replace("dueDate", { value: isoDate(match?.[2]), page: summary.page });
    replace("totalAmount", { value: brNumber(match?.[3]), page: summary.page });
  }
  const uc = first(
    pages,
    [/^([A-ZÀ-Ú][A-ZÀ-Ú\s]{5,80})\s+(\d{1,3}(?:\.\d{3}){2,3}-\d{2})\s*$/m],
    (value) => clean(value),
  );
  if (uc.value) {
    const line = pages[uc.page - 1].match(
      /^([A-ZÀ-Ú][A-ZÀ-Ú\s]{5,80})\s+(\d{1,3}(?:\.\d{3}){2,3}-\d{2})\s*$/m,
    );
    replace("holderName", { value: clean(line?.[1]), page: uc.page });
    replace("installationNumber", { value: clean(line?.[2]), page: uc.page });
  }
  const newUc = first(
    pages,
    [/^(?:[A-ZÀ-Ú][A-ZÀ-Ú .'-]*[ \t]+)?(\d{1,3}(?:\.\d{3}){3}-\d{2})\s+Pr[óo]xima Leitura\b/im],
    clean,
  );
  replace("installationNumber", newUc, "identified", true);
  const danfHolder = first(
    pages,
    [
      /^(?!COMPANHIA\b|DANF\b|FISCAL\b)([A-ZÀ-Ú][A-ZÀ-Ú ]{5,80})\n(?:R(?:UA)?|AV(?:ENIDA)?|PRA[ÇC]A|ESTRADA)\b/im,
    ],
    clean,
  );
  replace("holderName", danfHolder, "identified", true);
  const readingDates = first(
    pages,
    [/^(\d{1,2}\/\d{1,2}\/\d{4}\s+\d{1,2}\/\d{1,2}\/\d{4}\s+\d{1,3})\s*$/m],
    clean,
  );
  if (readingDates.value) {
    const match = readingDates.value.match(
      /(\d{1,2}\/\d{1,2}\/\d{4})\s+(\d{1,2}\/\d{1,2}\/\d{4})\s+(\d{1,3})/,
    );
    replace("currentReadDate", {
      value: isoDate(match?.[1]),
      page: readingDates.page,
    });
    replace("previousReadDate", {
      value: isoDate(match?.[2]),
      page: readingDates.page,
    });
    replace("billingDays", {
      value: brNumber(match?.[3]),
      page: readingDates.page,
    });
  }
  const meter = first(
    pages,
    [
      /^(\d{6,12}\s+Energia Ativa-kWh\s+\S+\s+[\d.,]+\s+[\d.,]+\s+[\d.,]+\s+[\d.,]+)/im,
    ],
    clean,
  );
  if (meter.value) {
    const match = meter.value.match(
      /^(\d{6,12})\s+Energia Ativa-kWh\s+\S+\s+([\d.,]+)\s+([\d.,]+)\s+([\d.,]+)\s+([\d.,]+)/i,
    );
    replace("previousReading", {
      value: brNumber(match?.[2]),
      page: meter.page,
    });
    replace("currentReading", {
      value: brNumber(match?.[3]),
      page: meter.page,
    });
    replace("multiplier", { value: brNumber(match?.[4]), page: meter.page });
    replace("billedConsumption", {
      value: brNumber(match?.[5]),
      page: meter.page,
    });
  }
  const tusd = first(
    pages,
    [
      /(Consumo Uso Sistema[^\n]*?\b[A-Z]{3}\/\d{2,4}\s+kWh\s+[\d.,]+\s+[\d.,]+\s+[\d.,]+)/i,
    ],
    clean,
  );
  if (tusd.value) {
    const match = tusd.value.match(
      /\bkWh\s+([\d.,]+)\s+([\d.,]+)\s+([\d.,]+)/i,
    );
    replace(
      "billedConsumption",
      { value: brNumber(match?.[1]), page: tusd.page },
      "identified",
      true,
    );
    replace(
      "tusdConsumption",
      { value: brNumber(match?.[1]), page: tusd.page },
      "review",
      true,
    );
    replace(
      "tusdRate",
      { value: brNumber(match?.[3]), page: tusd.page },
      "review",
      true,
    );
  }
  const te = first(
    pages,
    [
      /(Consumo\s*-\s*TE[^\n]*?\b[A-Z]{3}\/\d{2,4}\s+kWh\s+[\d.,]+\s+[\d.,]+\s+[\d.,]+)/i,
    ],
    clean,
  );
  if (te.value) {
    const match = te.value.match(/\bkWh\s+([\d.,]+)\s+([\d.,]+)\s+([\d.,]+)/i);
    replace(
      "teConsumption",
      { value: brNumber(match?.[1]), page: te.page },
      "review",
      true,
    );
    replace(
      "teRate",
      { value: brNumber(match?.[3]), page: te.page },
      "review",
      true,
    );
  }
  const lighting = first(
    pages,
    [/(?:IP-CIP|CIP)[^\n]*?\b[A-Z]{3}\/\d{2,4}\s+R?\$?\s*([\d.,]+)/i],
    brNumber,
  );
  replace("publicLighting", lighting, "identified", true);
  const flag = first(
    pages,
    [/(Adicional de Bandeira[^\n]*?\bkWh\s+([\d.,]+))/i],
    (value) => brNumber(value.match(/([\d.,]+)\s*$/)?.[1]),
  );
  replace("tariffFlag", flag, "review", true);
  const compactBarcode = first(pages, [/\b(\d{44,48})\b/], digits);
  replace("barcode", compactBarcode);
  const address = first(
    pages,
    [
      /^((?:RUA|AV(?:ENIDA)?|PCA|PRA[ÇC]A|ESTRADA)\s+[^\n]+\n[^\n]+\n\d{5}-\d{3}[^\n]*)/im,
    ],
    (value) => clean(value).replace(/\n/g, ", "),
  );
  replace("address", address);
  const taxValues = [
    /\bICMS\s+[\d.,]+\s+[\d.,]+\s+([\d.,]+)/i,
    /\bPIS\/PASEP\s+[\d.,]+\s+[\d.,]+\s+([\d.,]+)/i,
    /\bCOFINS\s+[\d.,]+\s+[\d.,]+\s+([\d.,]+)/i,
  ]
    .map((pattern) => brNumber(all.match(pattern)?.[1]))
    .filter(Boolean)
    .map(Number);
  if (taxValues.length)
    replace(
      "taxes",
      {
        value: String(
          Number(taxValues.reduce((sum, value) => sum + value, 0).toFixed(2)),
        ),
        page: 1,
      },
      "review",
      true,
    );
  const operationData = extractCpflOperationsFromPages(pages);
  if (operationData.measuredConsumption > 0)
    replace(
      "billedConsumption",
      { value: String(operationData.measuredConsumption), page: 1 },
      "identified",
      true,
    );
  if (operationData.summary.publicLighting > 0)
    replace(
      "publicLighting",
      { value: String(operationData.summary.publicLighting), page: 1 },
      "identified",
      true,
    );
  const billed = Number(
      found.find((f) => f.key === "billedConsumption")?.value,
    ),
    days = Number(found.find((f) => f.key === "billingDays")?.value);
  found.push(
    field(
      "dailyAverage",
      {
        value:
          billed > 0 && days > 0
            ? String(Number((billed / days).toFixed(3)))
            : "",
        page: null,
      },
      "review",
    ),
  );
  const historyMatches = [
    ...all.matchAll(
      /\b(JAN|FEV|MAR|ABR|MAI|JUN|JUL|AGO|SET|OUT|NOV|DEZ)\s+(\d{2})\s+\D*?(\d{1,6})\s+\d{1,3}(?=\s|$)/gim,
    ),
  ]
    .slice(0, 12)
    .map((m) => `${m[1].toUpperCase()}/${m[2]}: ${brNumber(m[3])} kWh`);
  found.push(
    field(
      "history",
      {
        value: historyMatches.join(" | "),
        page: historyMatches.length ? 1 : null,
      },
      "review",
    ),
  );
  return found;
}

export function cpflFieldsToDraft(
  fields,
  operations = [],
  saleTariff = DEFAULT_TSP_TARIFF,
  demandCharge = DEFAULT_DEMAND_SHARE,
  solarDiscount = 0,
  summary = {},
  proportionalPercent = 20,
) {
  const draft = {};
  for (const item of fields)
    if (item.selected && item.target && item.value !== "")
      draft[item.target] = item.value;
  if (!draft.multiplier) draft.multiplier = 1;
  draft.previousReading = 0;
  draft.currentReading = 0;
  draft.saleTariff = Number(saleTariff) || DEFAULT_TSP_TARIFF;
  draft.demandCharge = Number(demandCharge) || DEFAULT_DEMAND_SHARE;
  draft.adjustmentPercent = Number(proportionalPercent) || 20;
  draft.sourceInvoiceTotal = Number(summary.distributorInvoiceTotal || 0);
  draft.solarCreditDiscount = Math.max(0, Number(solarDiscount) || 0);
  draft.operations = operations.map((item) => {
    const consumption = /^Consumo Ponta\b.*TUSD/i.test(item.description),
      demand = /^Demanda \[kW\]/i.test(item.description),
      quantity = Number(item.quantity) || 0;
    return {
      description: clean(item.description).slice(0, 200),
      unit: clean(item.unit).slice(0, 10),
      quantity,
      aneelTariff: Number(item.aneelTariff) || 0,
      taxedTariff: consumption
        ? draft.saleTariff
        : Number(item.taxedTariff) || 0,
      value: Number(item.value) || 0,
      selected: item.selected === true,
    };
  });
  draft.publicLighting = Number(
    summary.publicLighting || draft.publicLighting || 0,
  );
  return draft;
}
export function findClientForCpfl(fields, clients) {
  const installation = digits(
    fields.find((f) => f.key === "installationNumber")?.value,
  );
  if (!installation) return null;
  const matches = clients.filter(
    (client) => digits(client.installationNumber) === installation,
  );
  return matches.length === 1 ? matches[0] : null;
}
export function calculateCpflCharge(consumption, tariff) {
  const kwh = Number(consumption),
    rate = Number(tariff);
  return Number.isFinite(kwh) && kwh >= 0 && Number.isFinite(rate) && rate >= 0
    ? Number((kwh * rate).toFixed(2))
    : null;
}
export function findDuplicateCpfl(records, clientId, referenceValue) {
  return (
    records.find(
      (item) => item.clientId === clientId && item.reference === referenceValue,
    ) || null
  );
}

const linesFromItems = (items) => {
  const rows = [];
  for (const item of items.filter((i) => clean(i.str))) {
    const y = Math.round(item.transform?.[5] || 0),
      x = item.transform?.[4] || 0;
    let row = rows.find((r) => Math.abs(r.y - y) <= 2);
    if (!row) {
      row = { y, items: [] };
      rows.push(row);
    }
    row.items.push({ x, text: clean(item.str) });
  }
  return rows
    .sort((a, b) => b.y - a.y)
    .map((row) =>
      row.items
        .sort((a, b) => a.x - b.x)
        .map((i) => i.text)
        .join(" "),
    )
    .join("\n");
};
export async function readPdfTextItems(page) {
  // Some Safari versions support getReader() but cannot iterate ReadableStream.
  const reader = page.streamTextContent().getReader();
  const items = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return items;
      for (const item of value.items) items.push(item);
    }
  } finally {
    reader.releaseLock();
  }
}

export async function readCpflPdf(file, onProgress = () => {}) {
  if (
    !file ||
    (!/\.pdf$/i.test(file.name || "") && file.type !== "application/pdf")
  )
    throw new Error("Selecione um arquivo PDF válido.");
  if (file.size === 0 || file.size > 12 * 1024 * 1024)
    throw new Error("O PDF deve ter entre 1 byte e 12 MB.");
  let buffer = await file.arrayBuffer(),
    pdf = null,
    worker = null;
  try {
    onProgress("Abrindo o PDF…", 5);
    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
    pdf = await pdfjs.getDocument({ data: buffer, isEvalSupported: false })
      .promise;
    if (pdf.numPages > 12)
      throw new Error(
        "O PDF possui mais de 12 páginas. Divida o arquivo antes de continuar.",
      );
    const pages = [];
    for (let index = 1; index <= pdf.numPages; index++) {
      onProgress(
        `Lendo texto da página ${index} de ${pdf.numPages}…`,
        10 + (index / pdf.numPages) * 35,
      );
      const page = await pdf.getPage(index);
      pages.push(linesFromItems(await readPdfTextItems(page)));
      page.cleanup();
    }
    let method = "Texto do PDF";
    if (pages.join("").replace(/\W/g, "").length < 80) {
      method = "OCR local";
      onProgress("O PDF parece digitalizado. Preparando OCR local…", 48);
      const { createWorker } = await import("tesseract.js");
      const base = new URL(`${import.meta.env.BASE_URL}ocr/`, location.origin)
        .href;
      worker = await createWorker("por", 1, {
        workerPath: `${base}worker.min.js`,
        corePath: `${base}tesseract-core-lstm.wasm.js`,
        langPath: base,
        cacheMethod: "none",
        logger: (message) => {
          if (message.status === "recognizing text")
            onProgress(
              `Reconhecendo texto: ${Math.round(message.progress * 100)}%`,
              50 + message.progress * 45,
            );
        },
      });
      pages.length = 0;
      for (let index = 1; index <= pdf.numPages; index++) {
        const page = await pdf.getPage(index),
          viewport = page.getViewport({ scale: 1.7 }),
          canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        await page.render({
          canvasContext: canvas.getContext("2d", { alpha: false }),
          viewport,
        }).promise;
        const result = await worker.recognize(canvas);
        pages.push(clean(result.data.text).replace(/\s*\n\s*/g, "\n"));
        canvas.width = 1;
        canvas.height = 1;
        page.cleanup();
      }
    }
    onProgress("Organizando os campos encontrados…", 97);
    const fields = extractCpflFieldsFromPages(pages),
      operationData = extractCpflOperationsFromPages(pages);
    return {
      fields,
      ...operationData,
      method,
      pageCount: pdf.numPages,
      fileName: file.name,
    };
  } catch (error) {
    if (error?.name === "PasswordException")
      throw new Error(
        "O PDF está protegido por senha. Use uma cópia sem proteção.",
      );
    if (/InvalidPDF|MissingPDF|UnexpectedResponse/i.test(error?.name || ""))
      throw new Error("O PDF está corrompido ou não pôde ser lido.");
    throw error;
  } finally {
    if (worker && typeof worker.terminate === "function")
      await worker.terminate();
    if (pdf && typeof pdf.destroy === "function") await pdf.destroy();
    buffer = null;
  }
}
