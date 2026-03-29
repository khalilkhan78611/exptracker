import React, { useState } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, SafeAreaView } from 'react-native';
import { Button, Input, theme, Header, Card } from '../../components/ui';
import { useAppStore } from '../../store/appStore';
import { authService } from '../../services/authService';
import { CURRENCIES } from '../../constants';
import { Currency } from '../../types';

export const OnboardingScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [selectedCurrency, setSelectedCurrency] = useState<Currency | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, setOnboardingComplete, setSelectedCurrency: saveCurrency } = useAppStore();

  const filteredCurrencies = CURRENCIES.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleComplete = async () => {
    if (!selectedCurrency || !user) return;

    try {
      await authService.updateUserProfile(user.id, { currency: selectedCurrency.code });
      saveCurrency(selectedCurrency);
      setOnboardingComplete(true);
    } catch (error) {
      console.error('Error saving currency:', error);
    }
  };

  const renderCurrencyItem = ({ item }: { item: Currency }) => (
    <TouchableOpacity
      style={[
        styles.currencyItem,
        selectedCurrency?.code === item.code && styles.currencyItemSelected,
      ]}
      onPress={() => setSelectedCurrency(item)}
    >
      <Text style={styles.currencyFlag}>{item.flag}</Text>
      <View style={styles.currencyInfo}>
        <Text style={styles.currencyName}>{item.name}</Text>
        <Text style={styles.currencyCode}>{item.code}</Text>
      </View>
      <Text style={styles.currencySymbol}>{item.symbol}</Text>
      {selectedCurrency?.code === item.code && (
        <View style={styles.checkmark}>
          <Text style={styles.checkmarkText}>✓</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Select Your Currency</Text>
        <Text style={styles.subtitle}>
          Choose the currency you use most often. You can change this later in settings.
        </Text>

        <Input
          placeholder="Search currency..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          icon="search"
          style={styles.searchInput}
        />

        <FlatList
          data={filteredCurrencies}
          renderItem={renderCurrencyItem}
          keyExtractor={(item) => item.code}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.currencyList}
        />

        <View style={styles.footer}>
          <Button
            title="Continue"
            onPress={handleComplete}
            disabled={!selectedCurrency}
            style={styles.continueButton}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

import { Text } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
    padding: theme.spacing.lg,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.lg,
  },
  searchInput: {
    marginBottom: theme.spacing.md,
  },
  currencyList: {
    paddingBottom: theme.spacing.xl,
  },
  currencyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  currencyItemSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '10',
  },
  currencyFlag: {
    fontSize: 28,
    marginRight: theme.spacing.md,
  },
  currencyInfo: {
    flex: 1,
  },
  currencyName: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
  },
  currencyCode: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  currencySymbol: {
    fontSize: 18,
    color: theme.colors.textSecondary,
    marginRight: theme.spacing.sm,
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  footer: {
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  continueButton: {
    width: '100%',
  },
});
