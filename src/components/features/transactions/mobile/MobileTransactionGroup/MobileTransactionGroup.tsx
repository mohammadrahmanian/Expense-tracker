import { type FC } from "react";

import { MobileTransactionRow } from "@/components/features/transactions/mobile/MobileTransactionRow";
import {
  getCategoryById,
  type TransactionDateGroup,
} from "@/lib/transactions.utils";
import { cn } from "@/lib/utils";
import { Category, Transaction } from "@/types";

type MobileTransactionGroupProps = {
  group: TransactionDateGroup;
  categories: Category[] | undefined;
  formatAmount: (amount: number) => string;
  openRowId: string | null;
  onRowOpenChange: (id: string, open: boolean) => void;
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
};

export const MobileTransactionGroup: FC<MobileTransactionGroupProps> = ({
  group,
  categories,
  formatAmount,
  openRowId,
  onRowOpenChange,
  onEdit,
  onDelete,
}) => (
  <div>
    <div className="sticky top-0 z-10 flex items-center justify-between bg-background px-5 py-2.5 pb-1.5">
      <span className="text-[13px] font-semibold text-foreground">
        {group.dateLabel}
      </span>
      <span
        className={cn(
          "text-xs font-semibold",
          group.dailyNet >= 0
            ? "text-success-500 dark:text-success-300"
            : "text-danger-500 dark:text-danger-300",
        )}
      >
        {group.dailyNet >= 0 ? "+" : "-"}
        {formatAmount(Math.abs(group.dailyNet))}
      </span>
    </div>
    {group.transactions.map((tx) => (
      <MobileTransactionRow
        key={tx.id}
        transaction={tx}
        category={getCategoryById(categories, tx.categoryId, tx.type)}
        formatAmount={formatAmount}
        isOpen={openRowId === tx.id}
        onOpenChange={(open) => onRowOpenChange(tx.id, open)}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    ))}
  </div>
);
