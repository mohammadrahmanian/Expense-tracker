import * as Sentry from "@sentry/react";
import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { screen, userEvent, waitFor } from "@/test/test-utils";

const REQUEST_ID = "secret-request-id";
const PASSWORD = "test-password";
const CONSENT_LINK = `/oauth/consent?request_id=${REQUEST_ID}&source=app`;
const LOGGED_IN = {
  status: 200,
  body: { user: { id: "1", name: "Test", email: "a@example.com" } },
};

const server = await vi.hoisted(async () => {
  const { startHttpServer } = await import("@/test/http-server");
  const responses: Record<string, { status: number; body?: unknown }> = {};
  const received = { byApi: "", bySentry: "" };

  const { host, close } = await startHttpServer(({ url, body }) => {
    if (url.includes("/envelope/")) {
      received.bySentry += body;
      return { status: 200 };
    }
    received.byApi += url + body;
    return responses[url.split("?")[0]] ?? { status: 500 };
  });
  vi.stubEnv("VITE_API_BASE_URL", `http://${host}/api`);
  vi.stubEnv("VITE_SENTRY_DSN", `http://key@${host}/1`);

  return { responses, received, close };
});

let closeApp = () => {};

const openAppWithSentryLogsAt = async (path: string) => {
  window.history.replaceState(null, "", path);
  document.body.innerHTML = '<div id="root"></div>';
  vi.resetModules();
  const { root } = await import("./main");
  closeApp = () => root.unmount();
  const appOptions = { ...Sentry.getClient()!.getOptions() };
  await Sentry.close();
  Sentry.init({ ...appOptions, beforeSendLog: undefined });
};

const logIn = async () => {
  await userEvent.type(await screen.findByLabelText(/email/i), "a@example.com");
  await userEvent.type(screen.getByLabelText(/^password/i), PASSWORD);
  await userEvent.click(screen.getByRole("button", { name: /^sign in$/i }));
};

const sentryReceives = (...texts: string[]) =>
  waitFor(
    async () => {
      await Sentry.flush();
      texts.forEach((text) => expect(server.received.bySentry).toContain(text));
    },
    { timeout: 5000 },
  );

describe("data that Sentry receives", () => {
  beforeEach(() => {
    vi.stubGlobal("CSS", { supports: () => false });
    Sentry.getIsolationScope().clearBreadcrumbs();
    server.received.byApi = "";
    server.received.bySentry = "";
    server.responses["/api/users/me"] = { status: 401 };
  });

  afterEach(async () => {
    closeApp();
    await Sentry.close();
  });

  afterAll(() => {
    server.close();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("does not contain the password when a login fails", async () => {
    server.responses["/api/users/login"] = { status: 500 };
    await openAppWithSentryLogsAt("/login");

    await logIn();
    await sentryReceives('"exception"', "[AUTH:login]");

    expect(server.received.byApi).toContain(PASSWORD);
    expect(server.received.bySentry).not.toContain(PASSWORD);
  }, 20000);

  it("contains the login page but not the request ID when a person opens an OAuth link and the login fails", async () => {
    server.responses["/api/users/login"] = { status: 500 };
    await openAppWithSentryLogsAt(CONSENT_LINK);

    await logIn();
    await sentryReceives('"exception"', "/login?returnTo=", "source%3Dapp");

    expect(server.received.bySentry).not.toContain(REQUEST_ID);
  }, 20000);

  it("does not contain the request ID when the approval of an OAuth request fails", async () => {
    server.responses["/api/users/me"] = LOGGED_IN;
    server.responses["/oauth/authorize/info"] = {
      status: 200,
      body: { clientName: "Test app", scope: null },
    };
    server.responses["/oauth/authorize/decision"] = { status: 500 };
    await openAppWithSentryLogsAt(CONSENT_LINK);

    await userEvent.click(
      await screen.findByRole("button", { name: /approve/i }),
    );
    await sentryReceives('"exception"', "[OAUTH:submit oauth decision]");

    expect(server.received.byApi).toContain(`"request_id":"${REQUEST_ID}"`);
    expect(server.received.bySentry).not.toContain(REQUEST_ID);
  }, 20000);

  it.each([
    ["", CONSENT_LINK],
    [
      " from a link with an encoded name",
      CONSENT_LINK.replace("request_id", "%72equest_id"),
    ],
  ])(
    "contains the consent page but not the request ID when the OAuth request%s does not load",
    async (_, link) => {
      server.responses["/api/users/me"] = LOGGED_IN;
      server.responses["/oauth/authorize/info"] = { status: 500 };
      await openAppWithSentryLogsAt(link);

      await sentryReceives(
        '"exception"',
        "[OAUTH:fetch oauth consent info]",
        "/oauth/consent?",
        "source=app",
      );

      expect(server.received.byApi).toContain(`request_id=${REQUEST_ID}`);
      expect(server.received.bySentry).not.toContain(REQUEST_ID);
    },
    20000,
  );
});
