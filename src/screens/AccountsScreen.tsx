import React from 'react';
import { View, StyleSheet, FlatList, SafeAreaView, TouchableOpacity } from 'react-native';
import { useAppStore } from '../../store/appStore';
import { Header, Card, theme, CategoryIcon, AmountDisplay, EmptyState } from '../../components/ui';
import { MaterialIcons } from '@expo/vector-icons';

export const AccountsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { accounts, transactions, user } = useAppStore();
  const currency = user?.currency || 'USD';

  // Calculate actual balance for each account
  const accountsWithBalance = accounts.map((account) => {
    const accountTransactions = transactions.filter((t) => t.accountId === account.id);
    const income = accountTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = accountTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    const actualBalance = income - expense;

    return { ...account, actualBalance };
  });

  const totalBalance = accountsWithBalance.reduce((sum, a) => sum + a.actualBalance, 0);

  const renderAccount = ({ item }: { item: typeof accountsWithBalance[0] }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('AddAccount', { account: item })}
    >
      <Card style={styles.accountCard}>
        <View style={styles.accountLeft}>
          <CategoryIcon icon={item.icon} color={item.color} size="md" />
          <View style={styles.accountInfo}>
            <Text style={styles.accountName}>{item.name}</Text>
            <Text style={styles.accountType}>{item.type}</Text>
            {item.note && <Text style={styles.accountNote}>{item.note}</Text>}
          </View>
        </View>
        <AmountDisplay
          amount={item.actualBalance}
          size="md"
          currency={currency}
        />
      </Card>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title="Accounts"
        onBack={() => navigation.goBack()}
        rightAction={{
          icon: 'add',
          onPress: () => navigation.navigate('AddAccount'),
        }}
      />

      {/* Total Balance */}
      <Card style={styles.totalCard}>
        <Text style={styles.totalLabel}>Total Balance</Text>
        <AmountDisplay amount={totalBalance} size="xl" currency={currency} />
        <Text style={styles.totalAccounts}>{accounts.length} accounts</Text>
      </Card>

      {/* Accounts List */}
      {accounts.length === 0 ? (
        <EmptyState
          icon="account-balance"
          title="No accounts yet"
          subtitle="Add your first account to get started"
          action={{
            title: 'Add Account',
            onPress: () => navigation.navigate('AddAccount'),
          }}
        />
      ) : (
        <FlatList
          data={accountsWithBalance}
          renderItem={renderAccount}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      )}
    </SafeAreaView>
  );
};

import { Text } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  totalCard: {
    margin: theme.spacing.lg,
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
  },
  totalLabel: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.8,
    marginBottom: theme.spacing.sm,
  },
  totalAccounts: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.8,
    marginTop: theme.spacing.sm,
  },
  listContent: {
    padding: theme.spacing.lg,
    paddingTop: 0,
  },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  accountLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  accountInfo: {
    marginLeft: theme.spacing.md,
    flex: 1,
  },
  accountName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  accountType: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    textTransform: 'capitalize',
    marginTop: 2,
  },
  accountNote: {
    fontSize: 12,
    color: theme.colors.textMuted,
    marginTop: 2,
    fontStyle: 'italic',
  },
});
