import type { ErrorEvent } from "@sentry/react";

const REQUEST_ID_IN_URL =
  /(request_id(?:=|%(?:25)*3D))(?:(?!%(?:25)*26)[^&#\s"'])+/gi;

const hideRequestId = (_key: string, value: unknown): unknown =>
  typeof value === "string"
    ? value.replace(REQUEST_ID_IN_URL, "$1[Filtered]")
    : value;

export const removeOAuthRequestId = ({
  sdkProcessingMetadata,
  ...report
}: ErrorEvent): ErrorEvent => ({
  ...JSON.parse(JSON.stringify(report, hideRequestId)),
  sdkProcessingMetadata,
});
