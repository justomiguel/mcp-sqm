import {
  Client,
  StreamableHTTPClientTransport,
} from "@modelcontextprotocol/client";

const origin =
  process.argv.slice(2).find((argument) => argument !== "--") ||
  "http://localhost:3000";

async function main() {
  const client = new Client({
    name: "mcp-sqm-test-client",
    version: "1.0.0",
  });
  const endpoint = new URL("/mcp", `${origin}/`);
  const transport = new StreamableHTTPClientTransport(endpoint);

  console.log("Connecting to", endpoint.toString());
  await client.connect(transport);

  console.log("Connected", client.getServerCapabilities());

  const { tools } = await client.listTools();
  console.log(
    "Tools",
    tools.map((tool) => tool.name)
  );

  const dolar = await client.callTool({
    name: "cotizacion_dolar",
    arguments: {},
  });
  console.log("cotizacion_dolar", dolar);

  const listado = await client.callTool({
    name: "listar_indicadores",
    arguments: { incluir_valores: false },
  });
  console.log("listar_indicadores", listado);

  await client.close();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
