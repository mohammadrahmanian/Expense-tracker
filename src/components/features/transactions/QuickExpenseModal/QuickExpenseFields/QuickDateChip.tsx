import { type FC, useState } from "react";

import { format, isToday, isYesterday } from "date-fns";
import { Calendar as CalendarIcon, ChevronDown } from "lucide-react";

import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type QuickDateChipProps = {
  value: Date;
  onChange: (date: Date) => void;
};

const formatDateLabel = (date: Date) => {
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, "MMM d");
};

export const QuickDateChip: FC<QuickDateChipProps> = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-1.5 h-9 rounded-md bg-neutral-100 px-3 text-[13px] font-medium text-neutral-600 transition-colors hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
        >
          <CalendarIcon className="h-3.5 w-3.5 text-neutral-600 dark:text-neutral-300" />
          <span>{formatDateLabel(value)}</span>
          <ChevronDown className="h-3.5 w-3.5 text-neutral-500 dark:text-neutral-300" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-0"
        align="start"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <Calendar
          mode="single"
          selected={value}
          defaultMonth={value}
          onSelect={(date) => {
            if (date) onChange(date);
            setIsOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
};
