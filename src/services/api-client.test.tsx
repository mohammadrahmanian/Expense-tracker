/// <reference types="node" />
import * as Sentry from "@sentry/react";
import { render, screen } from "@testing-library/react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { NavigationSetup } from "@/components/routing/AppRoutes/NavigationSetup";

import { authService } from "./auth.service";
import { oauthService } from "./oauth.service";
import { transactionsService } from "./transactions.service";

// A real HTTP server on a different origin, as in production. The API clients
// read the address on import, so the server must start before the imports.
const backend = await vi.hoisted(async () => {
  const { createServer } = await import("node:http");
  const state = { status: 200, receivedBody: "" };

  const server = createServer((request, response) => {
    let body = "";
    request.on("data", (chunk) => (body += chunk));
    request.on("end", () => {
      if (request.method !== "OPTIONS") state.receivedBody = body;
      response.writeHead(request.method === "OPTIONS" ? 204 : state.status, {
        "Access-Control-Allow-Origin": request.headers.origin,
        "Access-Control-Allow-Credentials": "true",
        "Access-Control-Allow-Headers": "content-type",
        "Content-Type": "application/json",
      });
      response.end(request.method === "OPTIONS" ? undefined : "{}");
    });
  });
  await new Promise<void>((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve()),
  );

  const address = server.address();
  const port = typeof address === "object" ? address?.port : undefined;
  vi.stubEnv("VITE_API_BASE_URL", `http://127.0.0.1:${port}/api`);

  return { state, close: () => server.close() };
});

afterAll(() => {
  backend.close();
  vi.unstubAllEnvs();
});

const openAppAt = (path: string) => {
  window.history.replaceState(null, "", path);
  render(
    <BrowserRouter>
      <NavigationSetup />
      <Routes>
        <Route path="/login" element={<h1>Login page</h1>} />
        <Route path="*" element={<h1>Other page</h1>} />
      </Routes>
    </BrowserRouter>,
  );
};

describe("when the API rejects a request", () => {
  beforeEach(() => {
    localStorage.setItem("user", "{}");
  });

  afterEach(() => {
    localStorage.clear();
    window.history.replaceState(null, "", "/");
  });

  it("sends the user to the login page when the session is expired", async () => {
    backend.state.status = 401;
    openAppAt("/dashboard");

    await expect(transactionsService.getAll()).rejects.toThrow();

    expect(await screen.findByText("Login page")).toBeInTheDocument();
    expect(localStorage.getItem("user")).toBeNull();
  });

  it.each(["/", "/register", "/oauth/consent"])(
    "stays on %s when the user is not logged in",
    async (path) => {
      backend.state.status = 401;
      openAppAt(path);

      await expect(authService.getCurrentUser()).rejects.toThrow();

      expect(screen.getByText("Other page")).toBeInTheDocument();
      expect(window.location.pathname).toBe(path);
    },
  );

  it("keeps the user logged in when the server has an error", async () => {
    backend.state.status = 500;
    openAppAt("/dashboard");

    await expect(transactionsService.getAll()).rejects.toThrow();

    expect(screen.getByText("Other page")).toBeInTheDocument();
    expect(localStorage.getItem("user")).toBe("{}");
  });
});

describe("data sent to Sentry when a request fails", () => {
  const sentToSentry: string[] = [];

  beforeAll(() => {
    Sentry.init({
      dsn: "https://key@sentry.example.com/1",
      enableLogs: true,
      transport: (options) =>
        Sentry.createTransport(options, async ({ body }) => {
          sentToSentry.push(
            typeof body === "string" ? body : new TextDecoder().decode(body),
          );
          return {};
        }),
    });
  });

  beforeEach(() => {
    sentToSentry.length = 0;
  });

  afterAll(async () => {
    await Sentry.close();
  });

  it("does not contain the password of a failed login", async () => {
    backend.state.status = 401;

    await expect(
      authService.login("a@example.com", "test-password"),
    ).rejects.toThrow();
    await Sentry.flush();

    expect(backend.state.receivedBody).toContain("test-password");
    expect(sentToSentry.join()).toContain("AUTH:login");
    expect(sentToSentry.join()).not.toContain("test-password");
  });

  it("does not contain the request ID of a failed OAuth decision", async () => {
    backend.state.status = 400;

    await expect(
      oauthService.submitDecision("secret-request-id", true),
    ).rejects.toThrow();
    await Sentry.flush();

    expect(backend.state.receivedBody).toContain("secret-request-id");
    expect(sentToSentry.join()).toContain("OAUTH:submit oauth decision");
    expect(sentToSentry.join()).not.toContain("secret-request-id");
  });
});
