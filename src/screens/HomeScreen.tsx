import React from 'react';
import { View, StyleSheet, ScrollView, SafeAreaView, RefreshControl } from 'react-native';
import { useAppStore } from '../../store/appStore';
import { useInsights } from '../../hooks/useInsights';
import { useSync } from '../../hooks/useSync';
import { Button, Card, theme, CategoryIcon, AmountDisplay, EmptyState } from '../../components/ui';
import { MaterialIcons } from '@expo/vector-icons';
import { startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { accounts, categories, transactions, user } = useAppStore();
  const { monthly, totalBalance, topSpendingCategories, currency } = useInsights();
  const { syncFromCloud } = useSync();
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await syncFromCloud();
    setRefreshing(false);
  };

  // Get recent transactions (last 5)
  const recentTransactions = transactions.slice(0, 5);

  // Get current month transactions for budget overview
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const currentMonthTransactions = transactions.filter((t) =>
    isWithinInterval(t.date, { start: monthStart, end: monthEnd })
  );

  const totalExpense = currentMonthTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyBudget = user?.monthlyBudget || 0;
  const budgetProgress = monthlyBudget > 0 ? (totalExpense / monthlyBudget) * 100 : 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good {getGreeting()},</Text>
          <Text style={styles.userName}>{user?.displayName || 'User'}</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.displayName?.[0]?.toUpperCase() || 'U'}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Balance Card */}
        <Card style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <AmountDisplay
            amount={totalBalance}
            size="xl"
            currency={currency}
            style={styles.balanceAmount}
          />
          <View style={styles.balanceStats}>
            <View style={styles.balanceStat}>
              <View style={[styles.statDot, { backgroundColor: theme.colors.income }]} />
              <Text style={styles.statLabel}>Income</Text>
              <AmountDisplay amount={monthly.totalIncome} type="income" size="sm" currency={currency} />
            </View>
            <View style={styles.balanceStat}>
              <View style={[styles.statDot, { backgroundColor: theme.colors.expense }]} />
              <Text style={styles.statLabel}>Expense</Text>
              <AmountDisplay amount={monthly.totalExpense} type="expense" size="sm" currency={currency} />
            </View>
          </View>
        </Card>

        {/* Budget Progress */}
        {monthlyBudget > 0 && (
          <Card style={styles.budgetCard}>
            <View style={styles.budgetHeader}>
              <Text style={styles.budgetTitle}>Monthly Budget</Text>
              <Text style={styles.budgetPercentage}>{Math.round(budgetProgress)}%</Text>
            </View>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(budgetProgress, 100)}%`,
                    backgroundColor: budgetProgress > 100 ? theme.colors.error : theme.colors.primary,
                  },
                ]}
              />
            </View>
            <View style={styles.budgetStats}>
              <Text style={styles.budgetSpent}>
                {new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(totalExpense)} spent
              </Text>
              <Text style={styles.budgetTotal}>
                of {new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(monthlyBudget)}
              </Text>
            </View>
          </Card>
        )}

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => navigation.navigate('AddTransaction')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: theme.colors.primary + '20' }]}>
                <MaterialIcons name="add" size={24} color={theme.colors.primary} />
              </View>
              <Text style={styles.quickActionText}>Add</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => navigation.navigate('Accounts')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: theme.colors.success + '20' }]}>
                <MaterialIcons name="account-balance" size={24} color={theme.colors.success} />
              </View>
              <Text style={styles.quickActionText}>Accounts</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => navigation.navigate('Categories')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: theme.colors.warning + '20' }]}>
                <MaterialIcons name="category" size={24} color={theme.colors.warning} />
              </View>
              <Text style={styles.quickActionText}>Categories</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => navigation.navigate('Export')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: theme.colors.info + '20' }]}>
                <MaterialIcons name="file-download" size={24} color={theme.colors.info} />
              </View>
              <Text style={styles.quickActionText}>Export</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Top Spending */}
        {topSpendingCategories.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Top Spending</Text>
            {topSpendingCategories.slice(0, 3).map((category) => {
              const cat = categories.find((c) => c.id === category.categoryId);
              return (
                <View key={category.categoryId} style={styles.spendingItem}>
                  <CategoryIcon icon={cat?.icon || 'help'} color={cat?.color || '#64748B'} size="sm" />
                  <View style={styles.spendingInfo}>
                    <Text style={styles.spendingName}>{category.categoryName}</Text>
                    <Text style={styles.spendingPercentage}>{category.amount > 0 ? Math.round((category.amount / topSpendingCategories.reduce((a, b) => a + b.amount, 0)) * 100) : 0}% of total</Text>
                  </View>
                  <AmountDisplay amount={category.amount} type="expense" size="sm" currency={currency} />
                </View>
              );
            })}
          </View>
        )}

        {/* Recent Transactions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <Button
              title="See All"
              onPress={() => navigation.navigate('Transactions')}
              variant="ghost"
              size="sm"
            />
          </View>

          {recentTransactions.length === 0 ? (
            <EmptyState
              icon="receipt"
              title="No transactions yet"
              subtitle="Add your first transaction to get started"
              action={{
                title: 'Add Transaction',
                onPress: () => navigation.navigate('AddTransaction'),
              }}
            />
          ) : (
            recentTransactions.map((transaction) => {
              const category = categories.find((c) => c.id === transaction.categoryId);
              const account = accounts.find((a) => a.id === transaction.accountId);
              
              return (
                <TouchableOpacity
                  key={transaction.id}
                  style={styles.transactionItem}
                  onPress={() => navigation.navigate('AddTransaction', { transaction })}
                >
                  <CategoryIcon
                    icon={category?.icon || 'help'}
                    color={category?.color || '#64748B'}
                    size="sm"
                  />
                  <View style={styles.transactionInfo}>
                    <Text style={styles.transactionCategory}>
                      {category?.name || 'Unknown'}
                    </Text>
                    <Text style={styles.transactionAccount}>
                      {account?.name || 'Unknown'} • {transaction.date.toLocaleDateString()}
                    </Text>
                  </View>
                  <AmountDisplay
                    amount={transaction.amount}
                    type={transaction.type}
                    size="md"
                    currency={currency}
                  />
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

import { Text, TouchableOpacity } from 'react-native';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Morning';
  if (hour < 18) return 'Afternoon';
  return 'Evening';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
  },
  greeting: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  userName: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.text,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  balanceCard: {
    marginHorizontal: theme.spacing.lg,
    backgroundColor: theme.colors.primary,
  },
  balanceLabel: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.8,
  },
  balanceAmount: {
    color: '#fff',
    marginTop: theme.spacing.sm,
  },
  balanceStats: {
    flexDirection: 'row',
    marginTop: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: '#fff',
    borderTopColor: '#ffffff30',
  },
  balanceStat: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: theme.spacing.lg,
  },
  statDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: theme.spacing.sm,
  },
  statLabel: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.8,
    marginRight: theme.spacing.xs,
  },
  budgetCard: {
    marginHorizontal: theme.spacing.lg,
    marginTop: theme.spacing.md,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  budgetTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  budgetPercentage: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  progressBar: {
    height: 8,
    backgroundColor: theme.colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  budgetStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: theme.spacing.sm,
  },
  budgetSpent: {
    fontSize: 14,
    color: theme.colors.text,
  },
  budgetTotal: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  section: {
    padding: theme.spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickAction: {
    alignItems: 'center',
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.sm,
  },
  quickActionText: {
    fontSize: 12,
    color: theme.colors.text,
  },
  spendingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  spendingInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  spendingName: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
  },
  spendingPercentage: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  transactionInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  transactionCategory: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
  },
  transactionAccount: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
});
