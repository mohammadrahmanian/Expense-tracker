import { useEffect, useState } from "react";

import { addDays, startOfDay } from "date-fns";

const getDayStart = (date: Date) => startOfDay(date).getTime();

const MAX_CHECK_DELAY_MS = 60_000;

// Use calendar days: a day has 23 or 25 hours when the clocks change.
const getMsUntilNextDay = (now: Date) =>
  getDayStart(addDays(now, 1)) - now.getTime();

/**
 * Returns the start of the current local day as a timestamp. The value changes
 * at midnight, and also when the user returns to the app, because timers can
 * run late after the device sleeps.
 */
export const useCurrentDay = (): number => {
  const [currentDay, setCurrentDay] = useState(() => getDayStart(new Date()));

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const update = () => {
      // Read the clock once, so midnight cannot fall between the two values.
      const now = new Date();
      clearTimeout(timer);
      setCurrentDay(getDayStart(now));
      // Check at least once a minute, because the time zone can change while
      // the app stays in focus.
      timer = setTimeout(
        update,
        Math.min(getMsUntilNextDay(now), MAX_CHECK_DELAY_MS),
      );
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") update();
    };

    update();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", update);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", update);
    };
  }, []);

  return currentDay;
};
