import { render, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { NavigationSetup } from "@/components/routing/AppRoutes/NavigationSetup";

import { authService } from "./auth.service";
import { transactionsService } from "./transactions.service";

const backend = await vi.hoisted(async () => {
  const { startHttpServer } = await import("@/test/http-server");
  const state = { status: 200 };

  const { host, close } = await startHttpServer(() => ({
    status: state.status,
  }));
  vi.stubEnv("VITE_API_BASE_URL", `http://${host}/api`);

  return { state, close };
});

afterAll(() => {
  backend.close();
  vi.unstubAllEnvs();
});

const openRouterAt = (path: string) => {
  window.history.replaceState(null, "", path);
  render(
    <BrowserRouter>
      <NavigationSetup />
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

  it("goes to /login and removes the saved user when the session is expired", async () => {
    backend.state.status = 401;
    openRouterAt("/dashboard");

    await expect(transactionsService.getAll()).rejects.toThrow();

    await waitFor(() => expect(window.location.pathname).toBe("/login"));
    expect(localStorage.getItem("user")).toBeNull();
  });

  it.each(["/", "/register", "/oauth/consent"])(
    "stays on %s when the user is not logged in",
    async (path) => {
      backend.state.status = 401;
      openRouterAt(path);

      await expect(authService.getCurrentUser()).rejects.toThrow();

      expect(window.location.pathname).toBe(path);
    },
  );

  it("stays on the page and keeps the saved user when the server has an error", async () => {
    backend.state.status = 500;
    openRouterAt("/dashboard");

    await expect(transactionsService.getAll()).rejects.toThrow();

    expect(window.location.pathname).toBe("/dashboard");
    expect(localStorage.getItem("user")).toBe("{}");
  });
});
