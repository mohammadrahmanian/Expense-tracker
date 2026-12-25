import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { format } from "date-fns";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { mockScreenSize } from "@/test/setup";

import { DateRangeDropdown } from "./DateRangeDropdown";

const openCalendar = async (option: "Custom Date" | "Custom Date Range") => {
  const onCustomDateSelect = vi.fn();
  const onCustomRangeSelect = vi.fn();
  const user = userEvent.setup();
  render(
    <DateRangeDropdown
      preset="this_month"
      startDate={undefined}
      endDate={undefined}
      onPresetChange={vi.fn()}
      onCustomDateSelect={onCustomDateSelect}
      onCustomRangeSelect={onCustomRangeSelect}
    />,
  );
  await user.click(screen.getByRole("button", { name: "This Month" }));
  await user.click(screen.getByRole("button", { name: option }));
  const clickDay = (day: string) =>
    user.click(within(screen.getByRole("grid")).getByText(day));
  return { user, clickDay, onCustomDateSelect, onCustomRangeSelect };
};

const applyButton = () => screen.getByRole("button", { name: "Apply" });
const toDay = (date: Date) => format(date, "yyyy-MM-dd");

describe("DateRangeDropdown calendar", () => {
  beforeEach(() => {
    mockScreenSize(1280);
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 5, 15, 12));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("applies the day that the user selects", async () => {
    const { user, clickDay, onCustomDateSelect } =
      await openCalendar("Custom Date");

    await clickDay("10");
    await user.click(applyButton());

    expect(toDay(onCustomDateSelect.mock.calls[0][0])).toBe("2026-06-10");
  });

  it("lets the user select a day in the previous month", async () => {
    const { user, clickDay, onCustomDateSelect } =
      await openCalendar("Custom Date");

    await user.click(screen.getByRole("button", { name: /previous month/i }));
    expect(screen.getByText("May 2026")).toBeInTheDocument();
    await clickDay("20");
    await user.click(applyButton());

    expect(toDay(onCustomDateSelect.mock.calls[0][0])).toBe("2026-05-20");
  });

  it("keeps Apply disabled until the user selects the end of the range", async () => {
    const { user, clickDay, onCustomRangeSelect } =
      await openCalendar("Custom Date Range");

    await clickDay("10");
    expect(screen.getByText("Jun 10, 2026")).toBeInTheDocument();
    expect(applyButton()).toBeDisabled();
    await clickDay("18");
    await user.click(applyButton());

    expect(onCustomRangeSelect.mock.calls[0].map(toDay)).toEqual([
      "2026-06-10",
      "2026-06-18",
    ]);
  });

  it("applies a range of one day when the user selects the same day two times", async () => {
    const { user, clickDay, onCustomRangeSelect } =
      await openCalendar("Custom Date Range");

    await clickDay("10");
    await clickDay("10");
    await user.click(applyButton());

    expect(onCustomRangeSelect.mock.calls[0].map(toDay)).toEqual([
      "2026-06-10",
      "2026-06-10",
    ]);
  });
});
