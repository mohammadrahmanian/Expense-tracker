import { format, subMonths } from "date-fns";
import {
  Calendar,
  CalendarArrowDown,
  CalendarCheck,
  CalendarMinus,
  CalendarRange,
  CalendarSearch,
  type LucideIcon,
} from "lucide-react";
import type { DateRange } from "react-day-picker";

import { DatePreset } from "@/lib/transactions.utils";

type PresetGroup = "day" | "month" | "custom";

type PresetOption = {
  value: DatePreset;
  label: string;
  icon: LucideIcon;
  group: PresetGroup;
};

export const LARGE_SCREEN_QUERY = "(min-width: 1024px)";

export type CalendarMode = "single" | "range" | null;

export const CALENDAR_MODE_TO_PRESET: Record<"single" | "range", DatePreset> = {
  single: "custom_date",
  range: "custom_range",
};

export type DateRangePanelProps = {
  preset: DatePreset;
  calendarMode: CalendarMode;
  pendingDate: Date | undefined;
  pendingRange: DateRange | undefined;
  canApply: boolean;
  onPresetClick: (value: DatePreset) => void;
  onPendingDateChange: (date: Date | undefined) => void;
  onPendingRangeChange: (range: DateRange | undefined) => void;
  onClear: () => void;
  onApply: () => void;
};

export const PRESET_OPTIONS: PresetOption[] = [
  { value: "today", label: "Today", icon: CalendarCheck, group: "day" },
  { value: "yesterday", label: "Yesterday", icon: CalendarMinus, group: "day" },
  { value: "this_month", label: "This Month", icon: Calendar, group: "month" },
  {
    value: "last_month",
    label: "Last Month",
    icon: CalendarArrowDown,
    group: "month",
  },
  {
    value: "custom_date",
    label: "Custom Date",
    icon: CalendarSearch,
    group: "custom",
  },
  {
    value: "custom_range",
    label: "Custom Date Range",
    icon: CalendarRange,
    group: "custom",
  },
];

const PRESET_GROUPS: PresetGroup[] = ["day", "month", "custom"];

export const GROUPED_PRESET_OPTIONS = PRESET_GROUPS.map((group) => ({
  group,
  options: PRESET_OPTIONS.filter((option) => option.group === group),
}));

export const getPillLabel = (
  preset: DatePreset,
  startDate?: Date,
  endDate?: Date,
): string => {
  if (preset === "custom_date" && startDate) {
    return format(startDate, "MMM dd");
  }
  if (preset === "custom_range" && startDate && endDate) {
    return `${format(startDate, "MMM dd")} – ${format(endDate, "MMM dd")}`;
  }
  switch (preset) {
    case "today":
      return "Today";
    case "yesterday":
      return "Yesterday";
    case "this_month":
      return format(new Date(), "MMM");
    case "last_month":
      return format(subMonths(new Date(), 1), "MMM");
    default:
      return "Date";
  }
};

export const getPresetLabel = (
  preset: DatePreset,
  startDate?: Date,
  endDate?: Date,
): string => {
  if (preset === "custom_date" && startDate) {
    return format(startDate, "MMM dd, yyyy");
  }
  if (preset === "custom_range" && startDate && endDate) {
    return `${format(startDate, "MMM dd")} – ${format(endDate, "MMM dd, yyyy")}`;
  }
  return PRESET_OPTIONS.find((o) => o.value === preset)?.label ?? "Select Date";
};
