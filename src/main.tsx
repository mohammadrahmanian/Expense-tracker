import { createRoot } from "react-dom/client";

import * as Sentry from "@sentry/react";

import { removeOAuthRequestId } from "@/lib/sentry-privacy";

import App from "./App.tsx";

import "./index.css";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  beforeSend: removeOAuthRequestId,
  beforeSendLog: () => null,
});

export const root = createRoot(document.getElementById("root")!);

root.render(<App />);
