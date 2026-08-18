import { INDICADORES, type IndicadorCodigo } from "./indicadores";

const BASE_URL = "https://mindicador.cl/api";

export type PuntoSerie = {
  fecha: string;
  valor: number;
};

export type SnapshotIndicador = {
  codigo: IndicadorCodigo;
  nombre: string;
  unidad_medida: string;
  fecha: string;
  valor: number;
};

export type SnapshotResponse = {
  version: string;
  autor: string;
  fecha: string;
} & Record<string, SnapshotIndicador | string>;

export type SerieResponse = {
  version: string;
  autor: string;
  codigo: string;
  nombre: string;
  unidad_medida: string;
  serie: PuntoSerie[];
};

export class MindicadorError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly url: string
  ) {
    super(message);
    this.name = "MindicadorError";
  }
}

type MindicadorErrorBody = {
  error?: string;
  message?: string;
};

function isSnapshotIndicador(value: unknown): value is SnapshotIndicador {
  return (
    typeof value === "object" &&
    value !== null &&
    "codigo" in value &&
    "valor" in value &&
    "fecha" in value
  );
}

export function toMindicadorDate(input: string): string {
  const trimmed = input.trim();

  if (/^\d{2}-\d{2}-\d{4}$/.test(trimmed)) {
    return trimmed;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [year, month, day] = trimmed.split("-");
    return `${day}-${month}-${year}`;
  }

  throw new MindicadorError(
    "La fecha debe ser YYYY-MM-DD o DD-MM-YYYY.",
    400,
    ""
  );
}

export function parsePeriodo(periodo?: string): {
  kind: "none" | "year" | "date";
  value?: string;
} {
  if (!periodo) {
    return { kind: "none" };
  }

  const trimmed = periodo.trim();

  if (/^\d{4}$/.test(trimmed)) {
    return { kind: "year", value: trimmed };
  }

  return { kind: "date", value: toMindicadorDate(trimmed) };
}

async function mindicadorFetch<T>(path: string): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "mcp-sqm-mindicador/1.0",
    },
    next: { revalidate: 300 },
  });

  let body: T | MindicadorErrorBody;

  try {
    body = (await response.json()) as T | MindicadorErrorBody;
  } catch {
    throw new MindicadorError(
      "mindicador.cl devolvió una respuesta inválida.",
      response.status,
      url
    );
  }

  if (!response.ok || (typeof body === "object" && body && "error" in body)) {
    const message =
      (body as MindicadorErrorBody).message ??
      `Error ${response.status} consultando mindicador.cl`;
    throw new MindicadorError(message, response.status, url);
  }

  return body as T;
}

export async function fetchSnapshot(): Promise<SnapshotIndicador[]> {
  const data = await mindicadorFetch<SnapshotResponse>("");
  const known = new Set(INDICADORES.map((item) => item.codigo));

  return Object.values(data).filter(
    (value): value is SnapshotIndicador =>
      isSnapshotIndicador(value) && known.has(value.codigo as IndicadorCodigo)
  );
}

export async function fetchIndicador(
  codigo: IndicadorCodigo,
  periodo?: string
): Promise<SerieResponse> {
  const parsed = parsePeriodo(periodo);

  if (parsed.kind === "none") {
    return mindicadorFetch<SerieResponse>(`/${codigo}`);
  }

  return mindicadorFetch<SerieResponse>(`/${codigo}/${parsed.value}`);
}

export async function fetchValorActual(
  codigo: IndicadorCodigo
): Promise<SnapshotIndicador> {
  const snapshot = await fetchSnapshot();
  const actual = snapshot.find((item) => item.codigo === codigo);

  if (!actual) {
    throw new MindicadorError(
      `No hay un valor actual para ${codigo}.`,
      404,
      `${BASE_URL}`
    );
  }

  return actual;
}
