import { createRoot } from "react-dom/client";

import * as Sentry from "@sentry/react";

import { removeOAuthRequestId } from "@/lib/sentry-privacy";

import App from "./App.tsx";

import "./index.css";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  // Setting this option to true will send default PII data to Sentry.
  // For example, automatic IP address collection on events
  sendDefaultPii: true,
  beforeSend: removeOAuthRequestId,
});

export const root = createRoot(document.getElementById("root")!);

root.render(<App />);
