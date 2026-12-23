import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useCurrentDay } from "./useCurrentDay";

const HOUR = 60 * 60 * 1000;
const day = (year: number, month: number, date: number) =>
  new Date(year, month - 1, date).getTime();

describe("useCurrentDay", () => {
  beforeEach(() => {
    vi.stubEnv("TZ", "Europe/Berlin");
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it("changes at each midnight", () => {
    vi.setSystemTime(new Date(2026, 11, 23, 22));
    const { result } = renderHook(() => useCurrentDay());
    expect(result.current).toBe(day(2026, 12, 23));

    act(() => void vi.advanceTimersByTime(2 * HOUR));
    expect(result.current).toBe(day(2026, 12, 24));

    act(() => void vi.advanceTimersByTime(24 * HOUR));
    expect(result.current).toBe(day(2026, 12, 25));
  });

  it("changes after a day with 25 hours", () => {
    // Summer time ends in Berlin on 25 October 2026.
    vi.setSystemTime(new Date(2026, 9, 24, 23));
    const { result } = renderHook(() => useCurrentDay());

    act(() => void vi.advanceTimersByTime(HOUR));
    expect(result.current).toBe(day(2026, 10, 25));

    act(() => void vi.advanceTimersByTime(25 * HOUR));
    expect(result.current).toBe(day(2026, 10, 26));
  });

  it.each([
    ["the page becomes visible", () => document, "visibilitychange"],
    ["the window gets focus", () => window, "focus"],
  ])("updates when %s and the timer is late", (_, getTarget, eventName) => {
    vi.setSystemTime(new Date(2026, 11, 23, 22));
    const { result } = renderHook(() => useCurrentDay());

    // Move the clock without running timers, as when the device sleeps.
    vi.setSystemTime(new Date(2026, 11, 24, 8));
    expect(result.current).toBe(day(2026, 12, 23));

    act(() => void getTarget().dispatchEvent(new Event(eventName)));
    expect(result.current).toBe(day(2026, 12, 24));
  });

  it("updates within a minute when the time zone changes in focus", () => {
    vi.stubEnv("TZ", "UTC");
    vi.setSystemTime(new Date("2026-12-23T22:00:00Z"));
    const { result } = renderHook(() => useCurrentDay());
    expect(result.current).toBe(Date.parse("2026-12-23T00:00:00Z"));

    // It is already 24 December in Karachi (UTC+5).
    vi.stubEnv("TZ", "Asia/Karachi");
    act(() => void vi.advanceTimersByTime(60_000));
    expect(result.current).toBe(Date.parse("2026-12-24T00:00:00+05:00"));
  });

  it("removes the timer on unmount", () => {
    const { unmount } = renderHook(() => useCurrentDay());
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
