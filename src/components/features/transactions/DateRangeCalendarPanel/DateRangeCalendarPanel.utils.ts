import { format, isSameDay } from "date-fns";
import type { DateRange } from "react-day-picker";

export const formatDateLabel = (start?: Date, end?: Date): string => {
  if (!start) return "No date selected";
  if (!end) return format(start, "MMM dd, yyyy");
  return start.getFullYear() !== end.getFullYear()
    ? `${format(start, "MMM dd, yyyy")} – ${format(end, "MMM dd, yyyy")}`
    : `${format(start, "MMM dd")} – ${format(end, "MMM dd, yyyy")}`;
};

export const requireSecondClick = (
  current: DateRange | undefined,
  next: DateRange | undefined,
): DateRange | undefined => {
  const waitsForEnd = !!current?.from && !current.to;
  const isOneDay = !!next?.from && !!next.to && isSameDay(next.from, next.to);
  return isOneDay && !waitsForEnd ? { from: next.from, to: undefined } : next;
};
