import * as React from "react";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";

import { buttonVariants } from "@/components/ui/button";
import { CalendarDay, CalendarDayButton } from "@/components/ui/calendar-day";
import { cn } from "@/lib/utils";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

const NAV_BUTTON_CLASS_NAME = cn(
  buttonVariants({ variant: "outline" }),
  "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100",
);

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        ...classNames,
        months: cn(
          "relative flex flex-col gap-4 sm:flex-row",
          classNames?.months,
        ),
        month: cn("space-y-4", classNames?.month),
        month_caption: cn(
          "flex items-center justify-center pt-1",
          classNames?.month_caption,
        ),
        caption_label: cn("text-sm font-medium", classNames?.caption_label),
        nav: cn(
          "absolute inset-x-1 top-0 flex items-center justify-between",
          classNames?.nav,
        ),
        button_previous: cn(NAV_BUTTON_CLASS_NAME, classNames?.button_previous),
        button_next: cn(NAV_BUTTON_CLASS_NAME, classNames?.button_next),
        month_grid: cn("w-full border-collapse", classNames?.month_grid),
        weekdays: cn("flex", classNames?.weekdays),
        weekday: cn(
          "w-9 rounded-md text-[0.8rem] font-normal text-muted-foreground",
          classNames?.weekday,
        ),
        week: cn("mt-2 flex w-full", classNames?.week),
        day: cn("h-9 w-9 text-sm", classNames?.day),
        day_button: cn("h-9 w-9", classNames?.day_button),
      }}
      components={{
        Chevron: ({ orientation, className }) => {
          const Icon = orientation === "right" ? ChevronRight : ChevronLeft;
          return <Icon className={cn("h-4 w-4", className)} />;
        },
        Day: CalendarDay,
        DayButton: CalendarDayButton,
      }}
      {...props}
    />
  );
}
Calendar.displayName = "Calendar";

export { Calendar };
