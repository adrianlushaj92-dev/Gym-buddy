import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, TrendingUp, TrendingDown } from "lucide-react";
import type { TransactionSummary, CategorySummary, Transaction } from "@shared/schema";
import { Navigation } from "@/components/Navigation";

export default function ReportsPage() {
  const [selectedYear, setSelectedYear] = useState("2025");
  
  const { data: summary, isLoading: summaryLoading } = useQuery<TransactionSummary>({
    queryKey: ['/api/reports/summary', selectedYear],
    queryFn: async () => {
      const response = await fetch(`/api/reports/summary?year=${selectedYear}`);
      if (!response.ok) throw new Error('Failed to fetch summary');
      return response.json();
    }
  });

  const { data: categorySummary, isLoading: categoryLoading } = useQuery<CategorySummary[]>({
    queryKey: ['/api/reports/categories', selectedYear],
    queryFn: async () => {
      const response = await fetch(`/api/reports/categories?year=${selectedYear}`);
      if (!response.ok) throw new Error('Failed to fetch category summary');
      return response.json();
    }
  });

  const { data: transactions, isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ['/api/transactions', selectedYear],
    queryFn: async () => {
      const response = await fetch(`/api/transactions?year=${selectedYear}`);
      if (!response.ok) throw new Error('Failed to fetch transactions');
      return response.json();
    }
  });

  const years = ['2024', '2023', '2022', '2021'];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD'
    }).format(amount);
  };

  const exportToCSV = () => {
    if (!transactions) return;

    const headers = ['Date', 'Description', 'Category', 'Type', 'Amount'];
    const csvContent = [
      headers.join(','),
      ...transactions.map(transaction => [
        transaction.date,
        `"${transaction.description.replace(/"/g, '""')}"`,
        `"${transaction.category}"`,
        transaction.type,
        Math.abs(transaction.amount).toFixed(2)
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = `financial-report-${selectedYear}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const exportSummaryReport = () => {
    if (!summary || !categorySummary || !transactions) return;

    const reportContent = `
FINANCIAL SUMMARY REPORT
Financial Year: ${selectedYear}-${parseInt(selectedYear) + 1}
Generated: ${new Date().toLocaleDateString('en-AU')}

========================
FINANCIAL OVERVIEW
========================
Total Income: ${formatCurrency(summary.totalIncome)}
Total Expenses: ${formatCurrency(summary.totalExpenses)}
Net Profit/Loss: ${formatCurrency(summary.netProfit)}
Total Transactions: ${summary.transactionCount}

========================
INCOME BREAKDOWN
========================
${categorySummary
  .filter(cat => cat.type === 'income')
  .map(cat => `${cat.category}: ${formatCurrency(cat.total)} (${cat.count} transactions)`)
  .join('\n')}

========================
EXPENSE BREAKDOWN
========================
${categorySummary
  .filter(cat => cat.type === 'expense')
  .map(cat => `${cat.category}: ${formatCurrency(cat.total)} (${cat.count} transactions)`)
  .join('\n')}

========================
TRANSACTION DETAILS
========================
${transactions
  .map(t => `${t.date} | ${t.description} | ${t.category} | ${t.type} | ${formatCurrency(Math.abs(t.amount))}`)
  .join('\n')}
    `.trim();

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = `financial-summary-${selectedYear}.txt`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <Navigation showBackButton={true} title="Reports" />
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
              Financial Reports
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Detailed reports for your accountant
            </p>
          </div>
          <div className="flex gap-3 mt-4 sm:mt-0">
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {years.map(year => (
                  <SelectItem key={year} value={year}>{year}-{parseInt(year) + 1}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={exportToCSV} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
            <Button onClick={exportSummaryReport} className="bg-blue-600 hover:bg-blue-700 text-white">
              <FileText className="w-4 h-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Financial Summary */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Financial Summary - FY {selectedYear}-{parseInt(selectedYear) + 1}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <p className="text-sm text-slate-500 mb-2">Total Income</p>
                <p className="text-2xl font-bold text-green-600">
                  {summaryLoading ? "..." : formatCurrency(summary?.totalIncome || 0)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-slate-500 mb-2">Total Expenses</p>
                <p className="text-2xl font-bold text-red-600">
                  {summaryLoading ? "..." : formatCurrency(summary?.totalExpenses || 0)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-slate-500 mb-2">Net Profit/Loss</p>
                <p className={`text-2xl font-bold ${(summary?.netProfit || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {summaryLoading ? "..." : formatCurrency(summary?.netProfit || 0)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-slate-500 mb-2">Total Transactions</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                  {summaryLoading ? "..." : summary?.transactionCount || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Category Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Income Categories */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
                Income by Category
              </CardTitle>
            </CardHeader>
            <CardContent>
              {categoryLoading ? (
                <div className="text-center py-8">Loading categories...</div>
              ) : (
                <div className="space-y-4">
                  {categorySummary
                    ?.filter(cat => cat.type === 'income')
                    .map((category, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{category.category}</p>
                        <p className="text-sm text-slate-500">{category.count} transactions</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-green-600">{formatCurrency(category.total)}</p>
                      </div>
                    </div>
                  )) || <p className="text-slate-500 text-center py-4">No income categories found</p>}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Expense Categories */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingDown className="w-5 h-5 mr-2 text-red-600" />
                Expenses by Category
              </CardTitle>
            </CardHeader>
            <CardContent>
              {categoryLoading ? (
                <div className="text-center py-8">Loading categories...</div>
              ) : (
                <div className="space-y-4">
                  {categorySummary
                    ?.filter(cat => cat.type === 'expense')
                    .map((category, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{category.category}</p>
                        <p className="text-sm text-slate-500">{category.count} transactions</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-red-600">{formatCurrency(category.total)}</p>
                      </div>
                    </div>
                  )) || <p className="text-slate-500 text-center py-4">No expense categories found</p>}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Report Instructions */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>For Your Accountant</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose dark:prose-invert max-w-none">
              <p className="mb-4">
                This report contains all your financial transactions for the {selectedYear}-{parseInt(selectedYear) + 1} financial year. 
                You can export this data in two formats:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <strong>CSV Export:</strong> Raw transaction data that can be imported into accounting software like Xero, MYOB, or QuickBooks.
                </li>
                <li>
                  <strong>Summary Report:</strong> A formatted text report with totals and category breakdowns that provides an overview of your financial position.
                </li>
              </ul>
              <p className="mt-4">
                Both exports include all necessary details for tax preparation and compliance reporting.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}