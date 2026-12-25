import type { ErrorEvent } from "@sentry/react";

const SECRET_NAME = "request_id";
const FILTERED = "[Filtered]";

const plainOrEncoded = (character: string) =>
  `(?:${character}|%(?:25)*${character.charCodeAt(0).toString(16)})`;

const NAME_IN_URL = [...SECRET_NAME].map(plainOrEncoded).join("");
const SECRET_IN_URL = new RegExp(`(${NAME_IN_URL}=)[^&#\\s"']+`, "gi");
const SECRET_IN_ENCODED_URL = new RegExp(
  `(${NAME_IN_URL}%((?:25)*)3D)(?:(?!%\\2(?:26|23))[^&#\\s"'])+`,
  "gi",
);

const hideSecret = (key: string, value: unknown): unknown => {
  if (key === SECRET_NAME) return FILTERED;
  if (typeof value !== "string") return value;
  return value
    .replace(SECRET_IN_URL, `$1${FILTERED}`)
    .replace(SECRET_IN_ENCODED_URL, `$1${FILTERED}`);
};

export const removeOAuthRequestId = ({
  sdkProcessingMetadata,
  ...report
}: ErrorEvent): ErrorEvent => ({
  ...JSON.parse(JSON.stringify(report, hideSecret)),
  sdkProcessingMetadata,
});
