/// <reference types="node" />
import { createServer } from "node:http";

type ReceivedRequest = { url: string; body: string };
type ServerResponse = { status: number; body?: unknown };

export const startHttpServer = async (
  respond: (request: ReceivedRequest) => ServerResponse,
) => {
  const server = createServer((request, response) => {
    let body = "";
    request.on("data", (chunk) => (body += chunk));
    request.on("end", () => {
      const isPreflight = request.method === "OPTIONS";
      const result = isPreflight
        ? { status: 204 }
        : respond({ url: request.url ?? "", body });
      response.writeHead(result.status, {
        "Access-Control-Allow-Origin": request.headers.origin ?? "*",
        "Access-Control-Allow-Credentials": "true",
        "Access-Control-Allow-Headers": "content-type",
        "Content-Type": "application/json",
      });
      response.end(isPreflight ? undefined : JSON.stringify(result.body ?? {}));
    });
  });
  await new Promise<void>((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve()),
  );

  const address = server.address();
  const port = typeof address === "object" ? address?.port : undefined;

  return { host: `127.0.0.1:${port}`, close: () => server.close() };
};
