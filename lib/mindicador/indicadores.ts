export const INDICADORES = [
  {
    codigo: "dolar",
    nombre: "Dólar observado",
    unidad: "Pesos",
    frecuencia: "diaria (hábil)",
  },
  {
    codigo: "dolar_intercambio",
    nombre: "Dólar acuerdo",
    unidad: "Pesos",
    frecuencia: "histórico (descontinuado)",
  },
  {
    codigo: "euro",
    nombre: "Euro",
    unidad: "Pesos",
    frecuencia: "diaria (hábil)",
  },
  {
    codigo: "uf",
    nombre: "Unidad de fomento (UF)",
    unidad: "Pesos",
    frecuencia: "diaria",
  },
  {
    codigo: "utm",
    nombre: "Unidad Tributaria Mensual (UTM)",
    unidad: "Pesos",
    frecuencia: "mensual",
  },
  {
    codigo: "ivp",
    nombre: "Índice de valor promedio (IVP)",
    unidad: "Pesos",
    frecuencia: "diaria",
  },
  {
    codigo: "ipc",
    nombre: "Índice de Precios al Consumidor (IPC)",
    unidad: "Porcentaje",
    frecuencia: "mensual",
  },
  {
    codigo: "imacec",
    nombre: "Imacec",
    unidad: "Porcentaje",
    frecuencia: "mensual",
  },
  {
    codigo: "tpm",
    nombre: "Tasa de Política Monetaria (TPM)",
    unidad: "Porcentaje",
    frecuencia: "según Banco Central",
  },
  {
    codigo: "libra_cobre",
    nombre: "Libra de cobre",
    unidad: "Dólar",
    frecuencia: "diaria (hábil)",
  },
  {
    codigo: "tasa_desempleo",
    nombre: "Tasa de desempleo",
    unidad: "Porcentaje",
    frecuencia: "mensual",
  },
  {
    codigo: "bitcoin",
    nombre: "Bitcoin",
    unidad: "Dólar",
    frecuencia: "diaria",
  },
] as const;

export type IndicadorCodigo = (typeof INDICADORES)[number]["codigo"];

export const CODIGOS_INDICADOR = INDICADORES.map((item) => item.codigo);

export const indicadorSchemaValues = [
  "dolar",
  "dolar_intercambio",
  "euro",
  "uf",
  "utm",
  "ivp",
  "ipc",
  "imacec",
  "tpm",
  "libra_cobre",
  "tasa_desempleo",
  "bitcoin",
] as const;
