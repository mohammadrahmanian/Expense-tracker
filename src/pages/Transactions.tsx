import { type FC, useMemo, useState } from "react";

import { DeleteTransactionDialog } from "@/components/features/transactions/DeleteTransactionDialog";
import { MobileTransactionsView } from "@/components/features/transactions/mobile/MobileTransactionsView";
import { TransactionForm } from "@/components/features/transactions/TransactionForm";
import { TransactionsList } from "@/components/features/transactions/TransactionsList";
import { TransactionsPageHeader } from "@/components/features/transactions/TransactionsPageHeader";
import { TransactionsSummaryCards } from "@/components/features/transactions/TransactionsSummaryCards";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import {
  ResponsiveDialog as Dialog,
  ResponsiveDialogContent as DialogContent,
} from "@/components/ui/responsive-dialog";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useDeleteTransaction } from "@/hooks/mutations/useDeleteTransaction";
import { useCategories } from "@/hooks/queries/useCategories";
import { useInfiniteTransactions } from "@/hooks/queries/useInfiniteTransactions";
import { useTransactions } from "@/hooks/queries/useTransactions";
import { useIsMobile } from "@/hooks/use-mobile";
import { useTransactionFilters } from "@/hooks/useTransactionFilters";
import { calculatePageTotals } from "@/lib/transactions.utils";
import { Transaction } from "@/types";

export const Transactions: FC = () => {
  const isMobile = useIsMobile();
  const { formatAmount } = useCurrency();
  const {
    state,
    queryParams,
    infiniteQueryParams,
    activeFilters,
    dateFilterProps,
    searchProps,
    typeFilterProps,
    sortProps,
    paginationProps,
    onCategoryFilterChange,
    applyBulkFilters,
  } = useTransactionFilters();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<
    Transaction | undefined
  >();
  const [deletingId, setDeletingId] = useState<string | undefined>();

  const {
    data: transactionsData,
    isLoading: transactionsLoading,
    isError: transactionsError,
    error: transactionsErrorInfo,
  } = useTransactions(queryParams, !isMobile);
  const infiniteQuery = useInfiniteTransactions(infiniteQueryParams, isMobile);
  const {
    data: categories,
    isLoading: categoriesLoading,
    isError: categoriesError,
    error: categoriesErrorInfo,
  } = useCategories();
  const deleteTransaction = useDeleteTransaction();

  const isLoading = transactionsLoading || categoriesLoading;
  const hasError = transactionsError || categoriesError;
  const transactions = useMemo(
    () => transactionsData?.items ?? [],
    [transactionsData?.items],
  );
  const totalTransactions = isMobile
    ? (infiniteQuery.data?.pages[0]?.total ?? 0)
    : (transactionsData?.total ?? 0);
  const pageTotals = useMemo(
    () => calculatePageTotals(transactions),
    [transactions],
  );

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setIsFormOpen(true);
  };
  const handleDelete = (id: string) => setDeletingId(id);
  const handleDeleteConfirm = () => {
    if (deletingId)
      deleteTransaction.mutate(deletingId, {
        onSuccess: () => setDeletingId(undefined),
      });
  };
  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingTransaction(undefined);
  };

  return (
    <DashboardLayout>
      {/* Mobile View */}
      <div className="md:hidden">
        <MobileTransactionsView
          infiniteData={infiniteQuery.data}
          totalTransactions={totalTransactions}
          categories={categories}
          isLoading={infiniteQuery.isLoading || categoriesLoading}
          hasNextPage={infiniteQuery.hasNextPage}
          isFetchingNextPage={infiniteQuery.isFetchingNextPage}
          fetchNextPage={infiniteQuery.fetchNextPage}
          typeFilter={typeFilterProps}
          search={searchProps}
          dateFilter={dateFilterProps}
          filterState={state}
          hasActiveFilters={activeFilters}
          onApplyBulkFilters={applyBulkFilters}
          onEdit={handleEdit}
          onDelete={handleDelete}
          formatAmount={formatAmount}
        />
      </div>

      {/* Desktop View */}
      <div className="hidden md:block space-y-5">
        <TransactionsPageHeader />

        <TransactionsSummaryCards
          totalIncome={pageTotals.totalIncome}
          totalExpenses={pageTotals.totalExpenses}
          net={pageTotals.net}
          totalTransactions={totalTransactions}
          hasError={hasError}
          isLoading={isLoading}
          formatAmount={formatAmount}
        />

        <TransactionsList
          transactions={transactions}
          totalTransactions={totalTransactions}
          categories={categories}
          isLoading={isLoading}
          hasError={hasError}
          transactionsError={transactionsError}
          transactionsErrorMessage={transactionsErrorInfo?.message}
          categoriesError={categoriesError}
          categoriesErrorMessage={categoriesErrorInfo?.message}
          hasActiveFilters={activeFilters}
          typeFilter={typeFilterProps}
          search={searchProps}
          dateFilter={dateFilterProps}
          categoryFilter={state.categoryFilter}
          onCategoryFilterChange={onCategoryFilterChange}
          sort={sortProps}
          onEdit={handleEdit}
          onDelete={handleDelete}
          isDeletingId={
            deleteTransaction.isPending
              ? deleteTransaction.variables
              : undefined
          }
          formatAmount={formatAmount}
          pagination={paginationProps}
        />
      </div>

      <Dialog
        open={isFormOpen}
        onOpenChange={(open) =>
          open ? setIsFormOpen(true) : handleFormClose()
        }
      >
        <DialogContent className="sm:max-w-2xl">
          <TransactionForm
            transaction={editingTransaction}
            onSuccess={handleFormClose}
            onCancel={handleFormClose}
          />
        </DialogContent>
      </Dialog>

      <DeleteTransactionDialog
        open={deletingId !== undefined}
        onClose={() => {
          setDeletingId(undefined);
          deleteTransaction.reset();
        }}
        onConfirm={handleDeleteConfirm}
        isPending={deleteTransaction.isPending}
        error={
          deleteTransaction.isError
            ? ((deleteTransaction.error as Error)?.message ??
              "Failed to delete transaction")
            : undefined
        }
      />
    </DashboardLayout>
  );
};
