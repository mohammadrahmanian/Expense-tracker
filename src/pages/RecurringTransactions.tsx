import { type FC, useMemo, useState } from "react";

import { useNavigate } from "react-router-dom";

import { DeleteRecurringDialog } from "@/components/features/recurring/DeleteRecurringDialog";
import { MobileRecurringTransactionsView } from "@/components/features/recurring/mobile/MobileRecurringTransactionsView";
import { RecurringList } from "@/components/features/recurring/RecurringList";
import { RecurringPageHeader } from "@/components/features/recurring/RecurringPageHeader";
import { RecurringSummaryCards } from "@/components/features/recurring/RecurringSummaryCards";
import { ToggleRecurringDialog } from "@/components/features/recurring/ToggleRecurringDialog";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useDeleteRecurringTransaction } from "@/hooks/mutations/useDeleteRecurringTransaction";
import { useToggleRecurringTransaction } from "@/hooks/mutations/useToggleRecurringTransaction";
import { useCategories } from "@/hooks/queries/useCategories";
import { useRecurringTransactions } from "@/hooks/queries/useRecurringTransactions";
import { useRecurringTransactionsFilters } from "@/hooks/useRecurringTransactionsFilters";
import {
  applyFilters,
  paginate,
  sortByNextOccurrence,
} from "@/lib/recurring-transactions.utils";
import type { RecurringTransaction } from "@/types";

export const RecurringTransactions: FC = () => {
  const { formatAmount } = useCurrency();
  const navigate = useNavigate();
  const {
    state,
    searchProps,
    typeFilterProps,
    statusFilterProps,
    categoryFilterProps,
    paginationProps,
  } = useRecurringTransactionsFilters();

  const recurringQuery = useRecurringTransactions();
  const categoriesQuery = useCategories();

  const deleteMut = useDeleteRecurringTransaction();
  const toggleMut = useToggleRecurringTransaction();

  const [deleting, setDeleting] = useState<RecurringTransaction | null>(null);
  const [toggling, setToggling] = useState<RecurringTransaction | null>(null);

  const { baseFiltered, visibleFiltered } = useMemo(
    () => applyFilters(recurringQuery.data, state),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      recurringQuery.data,
      state.searchTerm,
      state.typeFilter,
      state.categoryFilter,
      state.statusFilter,
    ],
  );
  const sorted = useMemo(
    () => sortByNextOccurrence(visibleFiltered, state.sortOrder),
    [visibleFiltered, state.sortOrder],
  );
  const pageSlice = useMemo(
    () => paginate(sorted, state.currentPage, state.pageSize),
    [sorted, state.currentPage, state.pageSize],
  );

  const isLoading = recurringQuery.isLoading || categoriesQuery.isLoading;
  const hasError = recurringQuery.isError || categoriesQuery.isError;
  const hasActiveFilters =
    !!state.searchTerm ||
    state.typeFilter !== "all" ||
    state.statusFilter !== "all" ||
    state.categoryFilter !== "all";

  const onEdit = (rt: RecurringTransaction) =>
    navigate(`/recurring-transactions/${rt.id}/edit`, {
      state: { from: "/recurring-transactions" },
    });
  const onDelete = (rt: RecurringTransaction) => setDeleting(rt);
  const onTogglePause = (rt: RecurringTransaction) => setToggling(rt);
  const onCreate = () => navigate("/recurring-transactions/new");

  return (
    <DashboardLayout>
      <div className="md:hidden">
        <MobileRecurringTransactionsView
          transactions={sorted}
          categories={categoriesQuery.data}
          isLoading={isLoading}
          hasError={hasError}
          totalAllCount={baseFiltered.length}
          hasActiveFilters={hasActiveFilters}
          search={searchProps}
          typeFilter={typeFilterProps}
          statusFilter={statusFilterProps}
          categoryFilter={categoryFilterProps}
          formatAmount={formatAmount}
          onCreate={onCreate}
          onEdit={onEdit}
          onTogglePause={onTogglePause}
          onDelete={onDelete}
          togglingId={toggleMut.isPending ? toggling?.id : undefined}
          deletingId={deleteMut.isPending ? deleting?.id : undefined}
        />
      </div>

      <div className="hidden md:block space-y-5">
        <RecurringPageHeader onCreate={onCreate} />
        <RecurringSummaryCards />
        <RecurringList
          transactions={pageSlice}
          categories={categoriesQuery.data}
          isLoading={isLoading}
          hasError={hasError}
          totalForAllTab={baseFiltered.length}
          totalAfterStatus={sorted.length}
          hasActiveFilters={hasActiveFilters}
          search={searchProps}
          typeFilter={typeFilterProps}
          statusFilter={statusFilterProps}
          categoryFilter={categoryFilterProps}
          pagination={paginationProps}
          formatAmount={formatAmount}
          onEdit={onEdit}
          onTogglePause={onTogglePause}
          onDelete={onDelete}
          togglingId={toggleMut.isPending ? toggling?.id : undefined}
          deletingId={deleteMut.isPending ? deleting?.id : undefined}
        />
      </div>

      <DeleteRecurringDialog
        target={deleting}
        isPending={deleteMut.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          deleteMut.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />

      <ToggleRecurringDialog
        target={toggling}
        isPending={toggleMut.isPending}
        onCancel={() => setToggling(null)}
        onConfirm={() => {
          if (!toggling) return;
          toggleMut.mutate(
            { id: toggling.id, active: !toggling.isActive },
            { onSuccess: () => setToggling(null) },
          );
        }}
      />
    </DashboardLayout>
  );
};

export default RecurringTransactions;
