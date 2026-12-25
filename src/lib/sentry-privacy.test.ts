import { describe, expect, it } from "vitest";

import { removeOAuthRequestId } from "./sentry-privacy";

const consentUrl = (query: string) => `https://app.test/oauth/consent?${query}`;
const loginUrl = (target: string) =>
  `https://app.test/login?returnTo=${encodeURIComponent(target)}`;

const urlInReport = (url: string) =>
  removeOAuthRequestId({ type: undefined, request: { url } }).request?.url;

describe("removeOAuthRequestId", () => {
  it.each([
    ["a plain name", "request_id=secret"],
    ["one encoded letter in the name", "%72equest_id=secret"],
    ["an encoded underscore in the name", "request%5Fid=secret"],
    ["an encoded & in the ID", "request_id=sec%26ret"],
  ])("hides the ID and keeps the other parts with %s", (_, idInUrl) => {
    const result = urlInReport(consentUrl(`a=1&${idInUrl}&b=2#section`));

    expect(result).toMatch(/\?a=1&[^&]+=\[Filtered\]&b=2#section$/);
  });

  it.each([
    ["a plain name", "request_id=secret"],
    ["one encoded letter in the name", "%72equest_id=secret"],
    ["an encoded & in the ID", "request_id=sec%26ret"],
  ])(
    "hides the ID and keeps the other parts of a return URL with %s",
    (_, idInUrl) => {
      const once = loginUrl(`/oauth/consent?a=1&${idInUrl}&b=2#section`);
      const twice = loginUrl(once);

      expect(urlInReport(once)).toMatch(
        /a%3D1%26[^&]+%3D\[Filtered\]%26b%3D2%23section$/,
      );
      expect(urlInReport(twice)).toMatch(
        /a%253D1%2526[^&]+%253D\[Filtered\]%2526b%253D2%2523section$/,
      );
    },
  );

  it("keeps a section that comes directly after the ID", () => {
    const target = "/oauth/consent?request_id=secret#section";

    expect(urlInReport(`https://app.test${target}`)).toMatch(
      /request_id=\[Filtered\]#section$/,
    );
    expect(urlInReport(loginUrl(target))).toMatch(
      /request_id%3D\[Filtered\]%23section$/,
    );
  });

  it("hides the ID in a field with the name request_id", () => {
    const report = removeOAuthRequestId({
      type: undefined,
      extra: { params: { request_id: "secret", page: 1 } },
    });

    expect(report.extra).toEqual({
      params: { request_id: "[Filtered]", page: 1 },
    });
  });

  it("does not change a report without the ID", () => {
    const report = {
      type: undefined,
      message: "Failed to load transactions",
      request: { url: "https://app.test/transactions?page=2" },
    };

    expect(removeOAuthRequestId(report)).toEqual(report);
  });
});
