import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useTransactionFilters } from "./useTransactionFilters";

const HOUR = 60 * 60 * 1000;

type Filters = ReturnType<typeof useTransactionFilters>;

/** Opens page 3 at 23:00 on the given day, then moves the time past midnight. */
const passMidnightOnPage3 = (
  date: Date,
  selectFilter: (filters: Filters) => void,
) => {
  vi.setSystemTime(date);
  const { result } = renderHook(() => useTransactionFilters());

  act(() => selectFilter(result.current));
  // Let the search debounce finish, because it also goes back to page 1.
  act(() => void vi.advanceTimersByTime(300));
  act(() => result.current.paginationProps.onPageChange(3));
  expect(result.current.queryParams.offset).toBe(20);

  const before = result.current.queryParams;
  act(() => void vi.advanceTimersByTime(HOUR));
  return { before, after: result.current.queryParams };
};

describe("useTransactionFilters at midnight", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("scrollTo", vi.fn());
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("goes back to page 1 when the date range changes", () => {
    const { before, after } = passMidnightOnPage3(
      new Date(2026, 11, 23, 23),
      ({ dateFilterProps }) => dateFilterProps.onDatePresetChange("today"),
    );

    expect(after.fromDate).not.toBe(before.fromDate);
    expect(after.offset).toBe(0);
  });

  it("keeps the page when a preset has the same date range", () => {
    const { before, after } = passMidnightOnPage3(
      new Date(2026, 11, 23, 23),
      ({ dateFilterProps }) => dateFilterProps.onDatePresetChange("this_month"),
    );

    expect(after).toEqual(before);
  });

  it("keeps the page for a custom date range", () => {
    const { before, after } = passMidnightOnPage3(
      new Date(2026, 11, 23, 23),
      ({ dateFilterProps }) =>
        dateFilterProps.onCustomRangeSelect(
          new Date(2026, 11, 1),
          new Date(2026, 11, 10),
        ),
    );

    expect(after).toEqual(before);
  });
});
