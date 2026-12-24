import { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { apiClient, setNavigationCallback } from "./api-client";
import { oauthClient } from "./oauth-client";

const failWith = (status: number) => (config: InternalAxiosRequestConfig) =>
  Promise.reject(
    new AxiosError("Request failed", AxiosError.ERR_BAD_REQUEST, config, null, {
      status,
      statusText: "",
      headers: {},
      config,
      data: {},
    }),
  );

describe("apiClient 401 handling", () => {
  const navigate = vi.fn();

  beforeEach(() => {
    navigate.mockClear();
    setNavigationCallback(navigate);
    localStorage.setItem("user", "{}");
  });

  afterEach(() => {
    localStorage.clear();
    window.history.replaceState(null, "", "/");
  });

  it("clears the user and redirects to login", async () => {
    window.history.replaceState(null, "", "/dashboard");

    await expect(
      apiClient.get("/transactions", { adapter: failWith(401) }),
    ).rejects.toBeInstanceOf(AxiosError);

    expect(localStorage.getItem("user")).toBeNull();
    expect(navigate).toHaveBeenCalledExactlyOnceWith("/login");
  });

  it.each(["/", "/login", "/register", "/oauth/consent"])(
    "does not redirect on %s",
    async (path) => {
      window.history.replaceState(null, "", path);

      await expect(
        apiClient.get("/users/me", { adapter: failWith(401) }),
      ).rejects.toBeInstanceOf(AxiosError);

      expect(localStorage.getItem("user")).toBeNull();
      expect(navigate).not.toHaveBeenCalled();
    },
  );

  it("keeps the user on other errors", async () => {
    window.history.replaceState(null, "", "/dashboard");

    await expect(
      apiClient.get("/transactions", { adapter: failWith(500) }),
    ).rejects.toBeInstanceOf(AxiosError);

    expect(localStorage.getItem("user")).toBe("{}");
    expect(navigate).not.toHaveBeenCalled();
  });
});

describe("error serialization", () => {
  it.each([
    ["apiClient", apiClient],
    ["oauthClient", oauthClient],
  ])("%s hides the request body", async (_name, client) => {
    const error: unknown = await client
      .post(
        "/users/login",
        { email: "a@example.com", password: "test-password" },
        { adapter: failWith(400) },
      )
      .catch((reason: unknown) => reason);

    expect(error).toBeInstanceOf(AxiosError);
    // The request itself must still contain the body.
    expect((error as AxiosError).config?.data).toContain("test-password");
    expect(JSON.stringify(error)).not.toContain("test-password");
  });
});
