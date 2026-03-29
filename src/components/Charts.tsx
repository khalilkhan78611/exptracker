import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { BarChart, PieChart, LineChart } from 'react-native-chart-kit';
import { theme } from './ui';
import { InsightData } from '../types';

const screenWidth = Dimensions.get('window').width;

interface ChartProps {
  data: InsightData;
  currency: string;
}

// Pie Chart for Category Breakdown
export const CategoryPieChart: React.FC<ChartProps> = ({ data, currency }) => {
  if (!data.categoryBreakdown || data.categoryBreakdown.length === 0) {
    return null;
  }

  const chartData = data.categoryBreakdown.slice(0, 6).map((item) => ({
    name: item.categoryName.length > 10 ? item.categoryName.slice(0, 10) + '...' : item.categoryName,
    amount: item.amount,
    color: item.color,
    legendFontColor: theme.colors.textSecondary,
    legendFontSize: 12,
  }));

  return (
    <View style={styles.chartContainer}>
      <Text style={styles.chartTitle}>Spending by Category</Text>
      <PieChart
        data={chartData}
        width={screenWidth - 48}
        height={220}
        chartConfig={{
          color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
        }}
        accessor="amount"
        backgroundColor="transparent"
        paddingLeft="15"
        center={[10, 0]}
        absolute
      />
    </View>
  );
};

// Bar Chart for Income vs Expense
export const IncomeExpenseBarChart: React.FC<ChartProps> = ({ data, currency }) => {
  const chartData = {
    labels: ['Income', 'Expense', 'Balance'],
    datasets: [
      {
        data: [data.totalIncome, data.totalExpense, data.netBalance],
        colors: [
          (opacity = 1) => theme.colors.income,
          (opacity = 1) => theme.colors.expense,
          (opacity = 1) => data.netBalance >= 0 ? theme.colors.income : theme.colors.expense,
        ],
      },
    ],
  };

  return (
    <View style={styles.chartContainer}>
      <Text style={styles.chartTitle}>Income vs Expense</Text>
      <BarChart
        data={chartData}
        width={screenWidth - 48}
        height={220}
        yAxisLabel={currency}
        yAxisSuffix=""
        chartConfig={{
          backgroundColor: theme.colors.background,
          backgroundGradientFrom: theme.colors.background,
          backgroundGradientTo: theme.colors.background,
          decimalPlaces: 0,
          color: (opacity = 1) => theme.colors.primary,
          labelColor: (opacity = 1) => theme.colors.textSecondary,
          style: {
            borderRadius: theme.borderRadius.md,
          },
        }}
        style={styles.chart}
        withCustomBarColorFromData
        flatColor
      />
    </View>
  );
};

// Line Chart for Trend
export const TrendLineChart: React.FC<ChartProps> = ({ data }) => {
  if (!data.trend || data.trend.length === 0) {
    return null;
  }

  // Get last 7 days of data
  const recentTrend = data.trend.slice(-7);

  const chartData = {
    labels: recentTrend.map((t) => {
      const date = new Date(t.date);
      return `${date.getDate()}/${date.getMonth() + 1}`;
    }),
    datasets: [
      {
        data: recentTrend.map((t) => t.income),
        color: (opacity = 1) => theme.colors.income,
        strokeWidth: 2,
      },
      {
        data: recentTrend.map((t) => t.expense),
        color: (opacity = 1) => theme.colors.expense,
        strokeWidth: 2,
      },
    ],
    legend: ['Income', 'Expense'],
  };

  return (
    <View style={styles.chartContainer}>
      <Text style={styles.chartTitle}>Trend (Last 7 Days)</Text>
      <LineChart
        data={chartData}
        width={screenWidth - 48}
        height={220}
        chartConfig={{
          backgroundColor: theme.colors.background,
          backgroundGradientFrom: theme.colors.background,
          backgroundGradientTo: theme.colors.background,
          decimalPlaces: 0,
          color: (opacity = 1) => theme.colors.primary,
          labelColor: (opacity = 1) => theme.colors.textSecondary,
          style: {
            borderRadius: theme.borderRadius.md,
          },
          propsForDots: {
            r: '4',
            strokeWidth: '2',
          },
        }}
        bezier
        style={styles.chart}
      />
    </View>
  );
};

// Summary Cards
export const InsightSummary: React.FC<ChartProps> = ({ data, currency }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <View style={styles.summaryContainer}>
      <View style={[styles.summaryCard, { backgroundColor: theme.colors.income + '15' }]}>
        <Text style={[styles.summaryLabel, { color: theme.colors.income }]}>Income</Text>
        <Text style={[styles.summaryAmount, { color: theme.colors.income }]}>
          {formatCurrency(data.totalIncome)}
        </Text>
      </View>
      
      <View style={[styles.summaryCard, { backgroundColor: theme.colors.expense + '15' }]}>
        <Text style={[styles.summaryLabel, { color: theme.colors.expense }]}>Expense</Text>
        <Text style={[styles.summaryAmount, { color: theme.colors.expense }]}>
          {formatCurrency(data.totalExpense)}
        </Text>
      </View>
      
      <View style={[
        styles.summaryCard, 
        { backgroundColor: (data.netBalance >= 0 ? theme.colors.income : theme.colors.expense) + '15' }
      ]}>
        <Text style={[
          styles.summaryLabel, 
          { color: data.netBalance >= 0 ? theme.colors.income : theme.colors.expense }
        ]}>
          Balance
        </Text>
        <Text style={[
          styles.summaryAmount, 
          { color: data.netBalance >= 0 ? theme.colors.income : theme.colors.expense }
        ]}>
          {formatCurrency(data.netBalance)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  chartContainer: {
    marginVertical: theme.spacing.md,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
    marginLeft: theme.spacing.sm,
  },
  chart: {
    borderRadius: theme.borderRadius.md,
    paddingRight: theme.spacing.md,
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  summaryCard: {
    flex: 1,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginHorizontal: theme.spacing.xs,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: theme.spacing.xs,
  },
  summaryAmount: {
    fontSize: 16,
    fontWeight: '700',
  },
});
