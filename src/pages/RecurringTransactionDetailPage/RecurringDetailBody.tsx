import { type FC } from "react";

import { QuickActionsCard } from "@/components/features/recurring/detail/QuickActionsCard";
import { ScheduleDetailsCard } from "@/components/features/recurring/detail/ScheduleDetailsCard";
import { UpcomingOccurrencesCard } from "@/components/features/recurring/detail/UpcomingOccurrencesCard";
import type { Category, RecurringStatus, RecurringTransaction } from "@/types";

import { RecurringDetailHero } from "./RecurringDetailHero";

const OCCURRENCES_TITLE = (
  <>
    <span className="lg:hidden">Occurrences</span>
    <span className="hidden lg:inline">Upcoming occurrences</span>
  </>
);

type RecurringDetailBodyProps = {
  transaction: RecurringTransaction;
  category: Category | undefined;
  status: RecurringStatus;
  formatAmount: (n: number) => string;
  onPause: () => void;
  onEdit: () => void;
  onDelete: () => void;
  isToggling: boolean;
  isDeleting: boolean;
};

export const RecurringDetailBody: FC<RecurringDetailBodyProps> = ({
  transaction,
  category,
  status,
  formatAmount,
  onPause,
  onEdit,
  onDelete,
  isToggling,
  isDeleting,
}) => (
  <div className="flex flex-col gap-5">
    <RecurringDetailHero
      transaction={transaction}
      category={category}
      status={status}
      formatAmount={formatAmount}
    />
    <div className="flex flex-col gap-5 lg:flex-row">
      <div className="order-2 lg:order-none lg:flex-1">
        <UpcomingOccurrencesCard
          transaction={transaction}
          status={status}
          formatAmount={formatAmount}
          title={OCCURRENCES_TITLE}
        />
      </div>
      <div className="order-1 flex flex-col gap-5 lg:order-none lg:w-[340px] lg:shrink-0 lg:gap-4">
        <QuickActionsCard
          status={status}
          onPause={onPause}
          onEdit={onEdit}
          onDelete={onDelete}
          isToggling={isToggling}
          isDeleting={isDeleting}
        />
        <ScheduleDetailsCard
          transaction={transaction}
          formatAmount={formatAmount}
        />
      </div>
    </div>
  </div>
);
