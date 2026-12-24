import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { HighchartsContainer } from "./highcharts-chart";

// Highcharts calls CSS.supports on import, and jsdom does not have it.
vi.hoisted(() => {
  window.CSS = { ...window.CSS, supports: () => false };
});

describe("HighchartsContainer", () => {
  it("renders a chart", () => {
    const { container } = render(
      <HighchartsContainer
        id="test"
        options={{ series: [{ type: "line", data: [1, 2, 3] }] }}
      />,
    );

    expect(container.querySelector("[data-chart='chart-test']")).toBeVisible();
    expect(container.querySelector("svg.highcharts-root")).toBeInTheDocument();
  });
});
