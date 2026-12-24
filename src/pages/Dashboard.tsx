import { useMemo } from "react";

import { DashboardErrorAlert } from "@/components/features/dashboard/DashboardErrorAlert";
import { ExpenseByCategory } from "@/components/features/dashboard/ExpenseByCategory";
import { RecentTransactions } from "@/components/features/dashboard/RecentTransactions";
import { SavingsProgress } from "@/components/features/dashboard/SavingsProgress";
import { StatsCards } from "@/components/features/dashboard/StatsCards";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useCategories } from "@/hooks/queries/useCategories";
import { useCategoryExpenses } from "@/hooks/queries/useCategoryExpenses";
import { useDashboardStats } from "@/hooks/queries/useDashboardStats";
import { useTransactions } from "@/hooks/queries/useTransactions";

const Dashboard = () => {
  const { formatAmount } = useCurrency();

  const {
    data: stats,
    isError: statsError,
    error: statsErrorDetails,
  } = useDashboardStats();

  const {
    data: transactionsData,
    isError: transactionsError,
    error: transactionsErrorDetails,
  } = useTransactions();

  const {
    data: categories,
    isError: categoriesError,
    error: categoriesErrorDetails,
  } = useCategories();

  const {
    data: categoryExpenses,
    isLoading: categoryExpensesLoading,
    isError: categoryExpensesError,
    error: categoryExpensesErrorDetails,
  } = useCategoryExpenses();

  const hasError =
    statsError || transactionsError || categoriesError || categoryExpensesError;

  const savingsRate =
    stats?.monthlyIncome && stats.monthlyIncome > 0
      ? ((stats.monthlySaving ?? 0) / stats.monthlyIncome) * 100
      : 0;

  const recentTransactions = useMemo(() => {
    if (!transactionsData?.items) return [];
    return [...transactionsData.items]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [transactionsData]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardErrorAlert
          statsError={statsErrorDetails}
          transactionsError={transactionsErrorDetails}
          categoriesError={categoriesErrorDetails}
          categoryExpensesError={categoryExpensesErrorDetails}
        />
        <StatsCards
          stats={stats}
          hasError={hasError}
          statsError={statsError}
          formatAmount={formatAmount}
          savingsRate={savingsRate}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SavingsProgress
            stats={stats}
            statsError={statsError}
            formatAmount={formatAmount}
            savingsRate={savingsRate}
          />
          <ExpenseByCategory
            categoryExpenses={categoryExpenses}
            categoryExpensesError={categoryExpensesError}
            categoryExpensesErrorMessage={categoryExpensesErrorDetails?.message}
            monthlyExpenses={formatAmount(stats?.monthlyExpenses || 0)}
            statsError={statsError}
            isLoading={categoryExpensesLoading}
            formatAmount={formatAmount}
          />
        </div>
        <RecentTransactions
          transactions={recentTransactions}
          categories={categories}
          isError={transactionsError || categoriesError}
          errorMessage={
            transactionsError
              ? transactionsErrorDetails?.message || "An error occurred"
              : categoriesErrorDetails?.message || "An error occurred"
          }
          formatAmount={formatAmount}
        />
      </div>
    </DashboardLayout>
  );
};

export { Dashboard };
