import {
  Day,
  DayButton,
  type DayButtonProps,
  type DayProps,
} from "react-day-picker";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const CalendarDay = ({ className, ...props }: DayProps) => {
  const { selected, outside, range_end: rangeEnd } = props.modifiers;

  return (
    <Day
      {...props}
      className={cn(
        "relative p-0 text-center focus-within:relative focus-within:z-20",
        selected &&
          "bg-gold-100 first:rounded-l-md last:rounded-r-md dark:bg-gold-900/40",
        selected && outside && "bg-gold-100/50 dark:bg-gold-900/20",
        rangeEnd && "rounded-r-md",
        className,
      )}
    />
  );
};

export const CalendarDayButton = ({ className, ...props }: DayButtonProps) => {
  const {
    selected,
    today,
    outside,
    disabled,
    range_middle: rangeMiddle,
  } = props.modifiers;

  return (
    <DayButton
      {...props}
      className={cn(
        buttonVariants({ variant: "ghost" }),
        "p-0 font-normal",
        today && "bg-accent",
        (outside || disabled) && "text-muted-foreground opacity-50",
        selected &&
          "bg-primary text-white opacity-100 hover:bg-primary hover:text-white focus:bg-primary focus:text-white",
        rangeMiddle &&
          "bg-gold-100 text-gold-800 hover:bg-gold-100 hover:text-gold-800 focus:bg-gold-100 focus:text-gold-800 dark:bg-gold-900/40 dark:text-gold-200 dark:hover:bg-gold-900/40 dark:hover:text-gold-200 dark:focus:bg-gold-900/40 dark:focus:text-gold-200",
        selected && outside && "bg-accent/50 text-muted-foreground opacity-30",
        className,
      )}
    />
  );
};
