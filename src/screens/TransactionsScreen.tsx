import React, { useState } from 'react';
import { View, StyleSheet, FlatList, SafeAreaView, TouchableOpacity } from 'react-native';
import { useAppStore } from '../../store/appStore';
import { Header, theme, CategoryIcon, AmountDisplay, EmptyState, Button } from '../../components/ui';
import { MaterialIcons } from '@expo/vector-icons';
import { format, startOfMonth, endOfMonth, isWithinInterval, startOfWeek, endOfWeek } from 'date-fns';

type FilterPeriod = 'all' | 'week' | 'month' | 'custom';
type FilterType = 'all' | 'income' | 'expense';

export const TransactionsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { transactions, categories, accounts, user } = useAppStore();
  const [period, setPeriod] = useState<FilterPeriod>('all');
  const [type, setType] = useState<FilterType>('all');
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const filteredTransactions = React.useMemo(() => {
    let filtered = [...transactions];

    // Period filter
    if (period === 'week') {
      const now = new Date();
      filtered = filtered.filter((t) => isWithinInterval(t.date, { start: startOfWeek(now), end: endOfWeek(now) }));
    } else if (period === 'month') {
      const now = new Date();
      filtered = filtered.filter((t) => isWithinInterval(t.date, { start: startOfMonth(now), end: endOfMonth(now) }));
    }

    // Type filter
    if (type !== 'all') {
      filtered = filtered.filter((t) => t.type === type);
    }

    // Account filter
    if (selectedAccount) {
      filtered = filtered.filter((t) => t.accountId === selectedAccount);
    }

    // Category filter
    if (selectedCategory) {
      filtered = filtered.filter((t) => t.categoryId === selectedCategory);
    }

    return filtered;
  }, [transactions, period, type, selectedAccount, selectedCategory]);

  const totalIncome = filteredTransactions.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = filteredTransactions.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const currency = user?.currency || 'USD';

  const renderTransaction = ({ item }: { item: typeof transactions[0] }) => {
    const category = categories.find((c) => c.id === item.categoryId);
    const account = accounts.find((a) => a.id === item.accountId);

    return (
      <TouchableOpacity
        style={styles.transactionItem}
        onPress={() => navigation.navigate('AddTransaction', { transaction: item })}
      >
        <CategoryIcon icon={category?.icon || 'help'} color={category?.color || '#64748B'} size="md" />
        <View style={styles.transactionInfo}>
          <Text style={styles.transactionCategory}>{category?.name || 'Unknown'}</Text>
          <Text style={styles.transactionDetails}>
            {account?.name} • {format(item.date, 'MMM dd, yyyy')}
          </Text>
          {item.note && <Text style={styles.transactionNote}>{item.note}</Text>}
        </View>
        <View style={styles.transactionRight}>
          <AmountDisplay amount={item.amount} type={item.type} currency={currency} />
          {item.receiptUrl && (
            <MaterialIcons name="attach-file" size={16} color={theme.colors.textMuted} style={styles.receiptIcon} />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title="Transactions"
        rightAction={{
          icon: 'filter-list',
          onPress: () => setShowFilters(!showFilters),
        }}
      />

      {/* Summary Cards */}
      <View style={styles.summaryContainer}>
        <View style={[styles.summaryCard, { backgroundColor: theme.colors.income + '15' }]}>
          <Text style={[styles.summaryLabel, { color: theme.colors.income }]}>Income</Text>
          <AmountDisplay amount={totalIncome} type="income" size="sm" currency={currency} />
        </View>
        <View style={[styles.summaryCard, { backgroundColor: theme.colors.expense + '15' }]}>
          <Text style={[styles.summaryLabel, { color: theme.colors.expense }]}>Expense</Text>
          <AmountDisplay amount={totalExpense} type="expense" size="sm" currency={currency} />
        </View>
      </View>

      {/* Filters */}
      {showFilters && (
        <View style={styles.filtersContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
            {/* Period Filters */}
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Period</Text>
              <View style={styles.filterButtons}>
                {(['all', 'week', 'month'] as FilterPeriod[]).map((p) => (
                  <TouchableOpacity
                    key={p}
                    style={[styles.filterChip, period === p && styles.filterChipActive]}
                    onPress={() => setPeriod(p)}
                  >
                    <Text style={[styles.filterChipText, period === p && styles.filterChipTextActive]}>
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Type Filter */}
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Type</Text>
              <View style={styles.filterButtons}>
                {(['all', 'income', 'expense'] as FilterType[]).map((t) => (
                  <TouchableOpacity
                    key={t}
                    style={[styles.filterChip, type === t && styles.filterChipActive]}
                    onPress={() => setType(t)}
                  >
                    <Text style={[styles.filterChipText, type === t && styles.filterChipTextActive]}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Clear Filters */}
            <Button
              title="Clear All"
              onPress={() => {
                setPeriod('all');
                setType('all');
                setSelectedAccount(null);
                setSelectedCategory(null);
              }}
              variant="ghost"
              size="sm"
              style={styles.clearButton}
            />
          </ScrollView>
        </View>
      )}

      {/* Transactions List */}
      {filteredTransactions.length === 0 ? (
        <EmptyState
          icon="receipt"
          title="No transactions found"
          subtitle="Try adjusting your filters or add a new transaction"
          action={{
            title: 'Add Transaction',
            onPress: () => navigation.navigate('AddTransaction'),
          }}
        />
      ) : (
        <FlatList
          data={filteredTransactions}
          renderItem={renderTransaction}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddTransaction')}
      >
        <MaterialIcons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

import { Text, ScrollView } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  summaryContainer: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  summaryCard: {
    flex: 1,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginRight: theme.spacing.sm,
  },
  summaryLabel: {
    fontSize: 12,
    marginBottom: theme.spacing.xs,
  },
  filtersContainer: {
    backgroundColor: theme.colors.surface,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  filterScroll: {
    paddingHorizontal: theme.spacing.lg,
  },
  filterGroup: {
    marginRight: theme.spacing.lg,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  filterButtons: {
    flexDirection: 'row',
  },
  filterChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginRight: theme.spacing.sm,
  },
  filterChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterChipText: {
    fontSize: 14,
    color: theme.colors.text,
  },
  filterChipTextActive: {
    color: '#fff',
  },
  clearButton: {
    alignSelf: 'center',
  },
  listContent: {
    padding: theme.spacing.lg,
    paddingBottom: 100,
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
  transactionDetails: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  transactionNote: {
    fontSize: 12,
    color: theme.colors.textMuted,
    marginTop: 2,
    fontStyle: 'italic',
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  receiptIcon: {
    marginTop: 2,
  },
  fab: {
    position: 'absolute',
    right: theme.spacing.lg,
    bottom: theme.spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
});
