import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import {
  fetchIndicador,
  fetchSnapshot,
  fetchValorActual,
  MindicadorError,
} from "@/lib/mindicador/client";
import {
  formatSerie,
  formatSnapshotItem,
  jsonText,
} from "@/lib/mindicador/format";
import {
  INDICADORES,
  indicadorSchemaValues,
} from "@/lib/mindicador/indicadores";

const indicadorCodigoSchema = z.enum(indicadorSchemaValues);

function toolError(error: unknown) {
  const message =
    error instanceof MindicadorError
      ? error.message
      : error instanceof Error
        ? error.message
        : "Error inesperado consultando mindicador.cl";

  return {
    isError: true as const,
    content: [{ type: "text" as const, text: message }],
  };
}

const handler = createMcpHandler(
  (server) => {
    server.registerTool(
      "listar_indicadores",
      {
        title: "Listar indicadores",
        description:
          "Lista los indicadores económicos chilenos disponibles en mindicador.cl (dólar, UF, UTM, euro, IPC, cobre, bitcoin, etc.) y, si se pide, sus valores actuales.",
        inputSchema: z
          .object({
            incluir_valores: z
              .boolean()
              .optional()
              .describe("Si es true, incluye el valor vigente de cada indicador."),
          })
          .strict(),
        annotations: {
          readOnlyHint: true,
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: true,
        },
      },
      async ({ incluir_valores }) => {
        try {
          const catalogo = INDICADORES.map((item) => ({
            codigo: item.codigo,
            nombre: item.nombre,
            unidad: item.unidad,
            frecuencia: item.frecuencia,
          }));

          if (!incluir_valores) {
            const payload = {
              fuente: "https://mindicador.cl/api",
              indicadores: catalogo,
            };
            return {
              content: [{ type: "text", text: jsonText(payload) }],
              structuredContent: payload,
            };
          }

          const snapshot = await fetchSnapshot();
          const valores = new Map(
            snapshot.map((item) => [item.codigo, formatSnapshotItem(item)])
          );
          const payload = {
            fuente: "https://mindicador.cl/api",
            indicadores: catalogo.map((item) => ({
              ...item,
              actual: valores.get(item.codigo) ?? null,
            })),
          };

          return {
            content: [{ type: "text", text: jsonText(payload) }],
            structuredContent: payload,
          };
        } catch (error) {
          return toolError(error);
        }
      }
    );

    server.registerTool(
      "cotizacion_dolar",
      {
        title: "Cotización del dólar",
        description:
          "Devuelve el dólar observado en pesos chilenos (CLP). Sin fecha entrega el valor vigente. Con fecha (YYYY-MM-DD o DD-MM-YYYY) consulta ese día. Con un año (YYYY) entrega la serie de ese año con resumen (mínimo, máximo, promedio).",
        inputSchema: z
          .object({
            fecha: z
              .string()
              .optional()
              .describe(
                "Fecha YYYY-MM-DD / DD-MM-YYYY, o un año YYYY. Si se omite, usa el valor vigente."
              ),
            limite: z
              .number()
              .int()
              .min(1)
              .max(60)
              .optional()
              .describe(
                "Cantidad máxima de puntos históricos a devolver cuando se consulta un año o la serie reciente. Default 15."
              ),
          })
          .strict(),
        annotations: {
          readOnlyHint: true,
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: true,
        },
      },
      async ({ fecha, limite }) => {
        try {
          if (!fecha) {
            const actual = await fetchValorActual("dolar");
            const payload = formatSnapshotItem(actual);
            return {
              content: [{ type: "text", text: jsonText(payload) }],
              structuredContent: payload,
            };
          }

          const data = await fetchIndicador("dolar", fecha);
          const payload = formatSerie(data, { limite, periodo: fecha });
          return {
            content: [{ type: "text", text: jsonText(payload) }],
            structuredContent: payload,
          };
        } catch (error) {
          return toolError(error);
        }
      }
    );

    server.registerTool(
      "consultar_indicador",
      {
        title: "Consultar indicador",
        description:
          "Consulta un indicador de mindicador.cl por código (uf, utm, euro, ipc, libra_cobre, bitcoin, etc.). Sin período entrega los últimos valores. Con fecha o año filtra esa serie.",
        inputSchema: z
          .object({
            codigo: indicadorCodigoSchema.describe(
              "Código del indicador: dolar, uf, utm, euro, ipc, libra_cobre, bitcoin, ..."
            ),
            periodo: z
              .string()
              .optional()
              .describe(
                "Fecha YYYY-MM-DD / DD-MM-YYYY, o un año YYYY. Si se omite, entrega la serie reciente."
              ),
            limite: z
              .number()
              .int()
              .min(1)
              .max(60)
              .optional()
              .describe("Máximo de puntos de la serie a devolver. Default 15."),
          })
          .strict(),
        annotations: {
          readOnlyHint: true,
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: true,
        },
      },
      async ({ codigo, periodo, limite }) => {
        try {
          const data = await fetchIndicador(codigo, periodo);
          const payload = formatSerie(data, { limite, periodo });
          return {
            content: [{ type: "text", text: jsonText(payload) }],
            structuredContent: payload,
          };
        } catch (error) {
          return toolError(error);
        }
      }
    );
  },
  {
    serverInfo: {
      name: "mcp-sqm-mindicador",
      version: "1.0.0",
    },
    instructions:
      "Cotizaciones económicas de Chile vía mindicador.cl. Usa cotizacion_dolar para el dólar observado en CLP. Usa consultar_indicador para UF, UTM, euro, cobre, IPC o bitcoin. Usa listar_indicadores para ver el catálogo.",
  }
);

export { handler as GET, handler as POST };
