import type { PuntoSerie, SerieResponse, SnapshotIndicador } from "./client";

const MAX_SERIE = 60;
const DEFAULT_SERIE = 15;

function toIsoDate(fecha: string): string {
  return fecha.slice(0, 10);
}

function summarize(serie: PuntoSerie[]) {
  if (serie.length === 0) {
    return null;
  }

  const valores = serie.map((punto) => punto.valor);
  const min = serie.reduce((best, punto) =>
    punto.valor < best.valor ? punto : best
  );
  const max = serie.reduce((best, punto) =>
    punto.valor > best.valor ? punto : best
  );
  const promedio =
    valores.reduce((total, valor) => total + valor, 0) / valores.length;

  return {
    puntos: serie.length,
    ultimo: {
      fecha: toIsoDate(serie[0].fecha),
      valor: serie[0].valor,
    },
    minimo: { fecha: toIsoDate(min.fecha), valor: min.valor },
    maximo: { fecha: toIsoDate(max.fecha), valor: max.valor },
    promedio: Number(promedio.toFixed(4)),
  };
}

export function clipSerie(serie: PuntoSerie[], limite?: number) {
  const size = Math.min(Math.max(limite ?? DEFAULT_SERIE, 1), MAX_SERIE);
  return serie.slice(0, size).map((punto) => ({
    fecha: toIsoDate(punto.fecha),
    valor: punto.valor,
  }));
}

export function formatSnapshotItem(item: SnapshotIndicador) {
  return {
    codigo: item.codigo,
    nombre: item.nombre,
    unidad: item.unidad_medida,
    fecha: toIsoDate(item.fecha),
    valor: item.valor,
    fuente: "https://mindicador.cl/api",
  };
}

export function formatSerie(
  data: SerieResponse,
  options?: { limite?: number; periodo?: string }
) {
  const resumen = summarize(data.serie);

  return {
    codigo: data.codigo,
    nombre: data.nombre,
    unidad: data.unidad_medida,
    periodo: options?.periodo ?? "ultimos_valores",
    fuente: "https://mindicador.cl/api",
    sin_datos: data.serie.length === 0,
    mensaje:
      data.serie.length === 0
        ? "No hay cotización publicada para ese período (fin de semana, feriado o indicador sin valor)."
        : undefined,
    resumen,
    serie: clipSerie(data.serie, options?.limite),
  };
}

export function jsonText(value: unknown): string {
  return JSON.stringify(value, null, 2);
}
