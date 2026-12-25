import * as Sentry from "@sentry/react";
import { afterAll, describe, expect, it, vi } from "vitest";

import { screen, userEvent, waitFor } from "@/test/test-utils";

const REQUEST_ID = "secret-request-id";

const server = await vi.hoisted(async () => {
  const { startHttpServer } = await import("@/test/http-server");
  const state = { loginStatus: 500 };
  const apiUrls: string[] = [];
  const sentryReports: string[] = [];

  const { host, close } = await startHttpServer(({ url, body }) => {
    if (url.includes("/envelope/")) {
      if (body.includes('"exception"')) sentryReports.push(body);
      return { status: 200 };
    }
    apiUrls.push(url);
    if (url === "/api/users/me") return { status: 401 };
    if (url === "/api/users/login") {
      return {
        status: state.loginStatus,
        body: { user: { id: "1", name: "Test", email: "a@example.com" } },
      };
    }
    return { status: 500 };
  });
  vi.stubEnv("VITE_API_BASE_URL", `http://${host}/api`);
  vi.stubEnv("VITE_SENTRY_DSN", `http://key@${host}/1`);

  return { state, apiUrls, sentryReports, close };
});

afterAll(() => {
  server.close();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const openAppAt = async (path: string) => {
  vi.stubGlobal("CSS", { supports: () => false });
  window.history.replaceState(null, "", path);
  document.body.innerHTML = '<div id="root"></div>';
  await import("./main");
};

const reportFor = (path: string) =>
  waitFor(
    () => {
      const report = server.sentryReports.find((body) =>
        body.includes(`"url":"${window.location.origin}${path}`),
      );
      expect(report).toBeDefined();
      return report!;
    },
    { timeout: 5000 },
  );

describe("error reports for a person who opens an OAuth link", () => {
  it("contain the page but not the request ID, before and after the login", async () => {
    await openAppAt(`/oauth/consent?request_id=${REQUEST_ID}&source=app`);

    await userEvent.type(
      await screen.findByLabelText(/email/i),
      "a@example.com",
    );
    await userEvent.type(screen.getByLabelText(/^password/i), "test-password");
    await userEvent.click(screen.getByRole("button", { name: /^sign in$/i }));
    const loginReport = await reportFor("/login");

    server.state.loginStatus = 200;
    await userEvent.click(screen.getByRole("button", { name: /^sign in$/i }));
    const consentReport = await reportFor("/oauth/consent");
    await Sentry.flush();

    expect(server.apiUrls.join()).toContain(REQUEST_ID);
    expect(loginReport).toContain("source%3Dapp");
    expect(consentReport).toContain("source=app");
    expect(server.sentryReports.join()).not.toContain(REQUEST_ID);
  }, 20000);
});
