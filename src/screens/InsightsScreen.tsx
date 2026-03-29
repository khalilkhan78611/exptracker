import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { useInsights } from '../../hooks/useInsights';
import { Header, theme, Card } from '../../components/ui';
import { CategoryPieChart, IncomeExpenseBarChart, TrendLineChart, InsightSummary } from '../../components/Charts';
import { MaterialIcons } from '@expo/vector-icons';

type Period = 'week' | 'month' | 'year';

export const InsightsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { weekly, monthly, yearly, currency, topSpendingCategories } = useInsights();
  const [activePeriod, setActivePeriod] = useState<Period>('month');

  const getActiveData = () => {
    switch (activePeriod) {
      case 'week':
        return weekly;
      case 'month':
        return monthly;
      case 'year':
        return yearly;
      default:
        return monthly;
    }
  };

  const activeData = getActiveData();

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Insights" />

      {/* Period Selector */}
      <View style={styles.periodSelector}>
        {(['week', 'month', 'year'] as Period[]).map((p) => (
          <TouchableOpacity
            key={p}
            style={[styles.periodButton, activePeriod === p && styles.periodButtonActive]}
            onPress={() => setActivePeriod(p)}
          >
            <Text style={[styles.periodButtonText, activePeriod === p && styles.periodButtonTextActive]}>
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Summary Cards */}
        <InsightSummary data={activeData} currency={currency} />

        {/* Charts */}
        <Card>
          <IncomeExpenseBarChart data={activeData} currency={currency} />
        </Card>

        <Card>
          <TrendLineChart data={activeData} />
        </Card>

        <Card>
          <CategoryPieChart data={activeData} currency={currency} />
        </Card>

        {/* Top Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Top Spending Categories</Text>
          {topSpendingCategories.length === 0 ? (
            <Card style={styles.emptyCard}>
              <MaterialIcons name="insights" size={48} color={theme.colors.textMuted} />
              <Text style={styles.emptyText}>No spending data yet</Text>
            </Card>
          ) : (
            topSpendingCategories.map((category, index) => (
              <Card key={category.categoryId} style={styles.categoryCard}>
                <View style={styles.categoryRow}>
                  <View style={[styles.categoryRank, { backgroundColor: category.color }]}>
                    <Text style={styles.categoryRankText}>{index + 1}</Text>
                  </View>
                  <View style={styles.categoryInfo}>
                    <Text style={styles.categoryName}>{category.categoryName}</Text>
                    <Text style={styles.categoryPercentage}>{category.percentage}% of total</Text>
                  </View>
                  <Text style={styles.categoryAmount}>
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(category.amount)}
                  </Text>
                </View>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${category.percentage}%`, backgroundColor: category.color },
                    ]}
                  />
                </View>
              </Card>
            ))
          )}
        </View>

        {/* Net Balance Trend */}
        <Card style={styles.netBalanceCard}>
          <View style={styles.netBalanceHeader}>
            <Text style={styles.netBalanceTitle}>Net Balance</Text>
            <View
              style={[
                styles.netBalanceBadge,
                {
                  backgroundColor: activeData.netBalance >= 0 ? theme.colors.income + '20' : theme.colors.expense + '20',
                },
              ]}
            >
              <Text
                style={[
                  styles.netBalanceBadgeText,
                  { color: activeData.netBalance >= 0 ? theme.colors.income : theme.colors.expense },
                ]}
              >
                {activeData.netBalance >= 0 ? '+' : '-'}
              </Text>
            </View>
          </View>
          <Text
            style={[
              styles.netBalanceAmount,
              { color: activeData.netBalance >= 0 ? theme.colors.income : theme.colors.expense },
            ]}
          >
            {new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(Math.abs(activeData.netBalance))}
          </Text>
          <Text style={styles.netBalanceDescription}>
            {activeData.netBalance >= 0
              ? 'You saved more than you spent this period'
              : 'You spent more than you saved this period'}
          </Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

import { Text } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  periodSelector: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  periodButton: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: theme.colors.primary,
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
  },
  periodButtonTextActive: {
    color: '#fff',
  },
  section: {
    padding: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  emptyCard: {
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  emptyText: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.md,
  },
  categoryCard: {
    marginBottom: theme.spacing.sm,
    padding: theme.spacing.md,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  categoryRank: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  categoryRankText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
  },
  categoryPercentage: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  categoryAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  progressBar: {
    height: 4,
    backgroundColor: theme.colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  netBalanceCard: {
    margin: theme.spacing.lg,
    marginTop: 0,
    padding: theme.spacing.lg,
  },
  netBalanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  netBalanceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  netBalanceBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  netBalanceBadgeText: {
    fontSize: 14,
    fontWeight: '700',
  },
  netBalanceAmount: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: theme.spacing.sm,
  },
  netBalanceDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
});
