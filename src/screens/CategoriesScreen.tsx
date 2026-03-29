import React from 'react';
import { View, StyleSheet, SectionList, SafeAreaView, TouchableOpacity } from 'react-native';
import { useAppStore } from '../../store/appStore';
import { Header, theme, CategoryIcon, EmptyState } from '../../components/ui';
import { MaterialIcons } from '@expo/vector-icons';
import { TransactionType } from '../../types';

export const CategoriesScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { categories } = useAppStore();

  const expenseCategories = categories.filter((c) => c.type === 'expense');
  const incomeCategories = categories.filter((c) => c.type === 'income');

  const sections = [
    { title: 'Expense Categories', data: expenseCategories, type: 'expense' as TransactionType },
    { title: 'Income Categories', data: incomeCategories, type: 'income' as TransactionType },
  ];

  const renderCategory = ({ item }: { item: typeof categories[0] }) => (
    <TouchableOpacity
      style={styles.categoryItem}
      onPress={() => navigation.navigate('AddCategory', { category: item })}
    >
      <CategoryIcon icon={item.icon} color={item.color} size="md" />
      <View style={styles.categoryInfo}>
        <Text style={styles.categoryName}>{item.name}</Text>
        {item.isDefault && (
          <View style={styles.defaultBadge}>
            <Text style={styles.defaultText}>Default</Text>
          </View>
        )}
      </View>
      <MaterialIcons name="chevron-right" size={24} color={theme.colors.textMuted} />
    </TouchableOpacity>
  );

  const renderSectionHeader = ({ section }: { section: { title: string; type: TransactionType } }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{section.title}</Text>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('AddCategory', { type: section.type })}
      >
        <MaterialIcons name="add" size={20} color={theme.colors.primary} />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Categories" onBack={() => navigation.goBack()} />

      {categories.length === 0 ? (
        <EmptyState
          icon="category"
          title="No categories yet"
          subtitle="Create your first category to organize your transactions"
          action={{
            title: 'Add Category',
            onPress: () => navigation.navigate('AddCategory', { type: 'expense' }),
          }}
        />
      ) : (
        <SectionList
          sections={sections}
          renderItem={renderCategory}
          renderSectionHeader={renderSectionHeader}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          stickySectionHeadersEnabled={false}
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
  listContent: {
    padding: theme.spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    marginTop: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.sm,
  },
  categoryInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
  },
  defaultBadge: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: theme.colors.primary + '20',
    borderRadius: 4,
  },
  defaultText: {
    fontSize: 10,
    color: theme.colors.primary,
    fontWeight: '600',
  },
});
