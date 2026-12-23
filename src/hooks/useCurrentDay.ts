import { useEffect, useState } from "react";

import { addDays, startOfDay } from "date-fns";

const getCurrentDay = () => startOfDay(new Date()).getTime();

const getMsUntilNextDay = () => {
  const now = new Date();
  // Use calendar days: a day has 23 or 25 hours when the clocks change.
  return startOfDay(addDays(now, 1)).getTime() - now.getTime();
};

/**
 * Returns the start of the current local day as a timestamp. The value changes
 * at midnight, and also when the user returns to the app, because timers can
 * run late after the device sleeps.
 */
export const useCurrentDay = (): number => {
  const [currentDay, setCurrentDay] = useState(getCurrentDay);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const update = () => {
      clearTimeout(timer);
      setCurrentDay(getCurrentDay());
      timer = setTimeout(update, getMsUntilNextDay());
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
