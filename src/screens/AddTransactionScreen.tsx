import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Alert, Image } from 'react-native';
import { useTransactions } from '../../hooks/useTransactions';
import { useAccounts } from '../../hooks/useAccounts';
import { useCategories } from '../../hooks/useCategories';
import { storageService } from '../../services/storageService';
import { useAppStore } from '../../store/appStore';
import { Header, Input, Button, theme, CategoryIcon, Card } from '../../components/ui';
import { MaterialIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { Transaction, Account, Category, TransactionType } from '../../types';

interface AddTransactionScreenProps {
  navigation: any;
  route?: { params?: { transaction?: Transaction } };
}

export const AddTransactionScreen: React.FC<AddTransactionScreenProps> = ({ navigation, route }) => {
  const editingTransaction = route?.params?.transaction;
  const { accounts, categories, user } = useAppStore();
  const { createTransaction, editTransaction, removeTransaction, uploadReceipt, loading } = useTransactions();

  const [amount, setAmount] = useState(editingTransaction?.amount.toString() || '');
  const [type, setType] = useState<TransactionType>(editingTransaction?.type || 'expense');
  const [selectedCategory, setSelectedCategory] = useState<string>(editingTransaction?.categoryId || '');
  const [selectedAccount, setSelectedAccount] = useState<string>(editingTransaction?.accountId || '');
  const [note, setNote] = useState(editingTransaction?.note || '');
  const [date, setDate] = useState(editingTransaction?.date || new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [receiptUri, setReceiptUri] = useState<string | null>(editingTransaction?.receiptUrl || null);
  const [isRecurring, setIsRecurring] = useState(editingTransaction?.isRecurring || false);

  const filteredCategories = categories.filter((c) => c.type === type);
  const currency = user?.currency || 'USD';

  const handleSave = async () => {
    if (!amount || !selectedCategory || !selectedAccount) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const transactionData = {
      amount: parseFloat(amount),
      type,
      categoryId: selectedCategory,
      accountId: selectedAccount,
      note: note || undefined,
      date,
      receiptUrl: receiptUri || undefined,
      isRecurring,
    };

    try {
      if (editingTransaction) {
        await editTransaction(editingTransaction.id, transactionData);
      } else {
        await createTransaction(transactionData);
      }
      navigation.goBack();
    } catch (error) {
      console.error('Error saving transaction:', error);
    }
  };

  const handleDelete = () => {
    if (!editingTransaction) return;
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await removeTransaction(editingTransaction.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleAttachReceipt = async () => {
    try {
      const uri = await storageService.pickImage();
      if (uri) {
        if (editingTransaction) {
          const downloadUrl = await uploadReceipt(editingTransaction.id, uri);
          setReceiptUri(downloadUrl);
        } else {
          setReceiptUri(uri);
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to attach receipt');
    }
  };

  const handleTakePhoto = async () => {
    try {
      const uri = await storageService.takePhoto();
      if (uri) {
        if (editingTransaction) {
          const downloadUrl = await uploadReceipt(editingTransaction.id, uri);
          setReceiptUri(downloadUrl);
        } else {
          setReceiptUri(uri);
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take photo');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title={editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
        onBack={() => navigation.goBack()}
        rightAction={
          editingTransaction
            ? { icon: 'delete', onPress: handleDelete }
            : undefined
        }
      />

      <ScrollView style={styles.content}>
        {/* Type Selector */}
        <View style={styles.typeSelector}>
          <TouchableOpacity
            style={[styles.typeButton, type === 'expense' && styles.typeButtonActive]}
            onPress={() => setType('expense')}
          >
            <Text style={[styles.typeButtonText, type === 'expense' && styles.typeButtonTextActive]}>
              Expense
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.typeButton, type === 'income' && styles.typeButtonActive]}
            onPress={() => setType('income')}
          >
            <Text style={[styles.typeButtonText, type === 'income' && styles.typeButtonTextActive]}>
              Income
            </Text>
          </TouchableOpacity>
        </View>

        {/* Amount */}
        <View style={styles.amountContainer}>
          <Text style={styles.amountCurrency}>{currency}</Text>
          <Input
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="0.00"
            style={styles.amountInput}
          />
        </View>

        {/* Account Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {accounts.map((account) => (
              <TouchableOpacity
                key={account.id}
                style={[
                  styles.accountChip,
                  selectedAccount === account.id && styles.accountChipActive,
                ]}
                onPress={() => setSelectedAccount(account.id)}
              >
                <CategoryIcon icon={account.icon} color={account.color} size="sm" />
                <Text style={styles.accountChipText}>{account.name}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.addAccountChip}
              onPress={() => navigation.navigate('AddAccount')}
            >
              <MaterialIcons name="add" size={20} color={theme.colors.primary} />
              <Text style={styles.addAccountText}>New</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Category Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Category</Text>
          <View style={styles.categoryGrid}>
            {filteredCategories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryChip,
                  selectedCategory === category.id && styles.categoryChipActive,
                ]}
                onPress={() => setSelectedCategory(category.id)}
              >
                <CategoryIcon icon={category.icon} color={category.color} size="sm" />
                <Text style={styles.categoryChipText}>{category.name}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.addCategoryChip}
              onPress={() => navigation.navigate('AddCategory', { type })}
            >
              <MaterialIcons name="add" size={20} color={theme.colors.primary} />
              <Text style={styles.addCategoryText}>New</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Date */}
        <TouchableOpacity
          style={styles.dateSelector}
          onPress={() => setShowDatePicker(true)}
        >
          <MaterialIcons name="calendar-today" size={24} color={theme.colors.textSecondary} />
          <Text style={styles.dateText}>{format(date, 'MMMM dd, yyyy')}</Text>
          <MaterialIcons name="chevron-right" size={24} color={theme.colors.textMuted} />
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display="default"
            onChange={(event, selectedDate) => {
              setShowDatePicker(false);
              if (selectedDate) setDate(selectedDate);
            }}
          />
        )}

        {/* Note */}
        <Input
          label="Note (Optional)"
          placeholder="Add a note..."
          value={note}
          onChangeText={setNote}
          multiline
          numberOfLines={3}
        />

        {/* Receipt */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Receipt</Text>
          {receiptUri ? (
            <View style={styles.receiptContainer}>
              <Image source={{ uri: receiptUri }} style={styles.receiptImage} />
              <TouchableOpacity
                style={styles.removeReceipt}
                onPress={() => setReceiptUri(null)}
              >
                <MaterialIcons name="close" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.receiptButtons}>
              <Button
                title="Take Photo"
                onPress={handleTakePhoto}
                variant="outline"
                icon="camera-alt"
                style={styles.receiptButton}
              />
              <Button
                title="Choose from Library"
                onPress={handleAttachReceipt}
                variant="outline"
                icon="photo-library"
                style={styles.receiptButton}
              />
            </View>
          )}
        </View>

        {/* Recurring */}
        <TouchableOpacity
          style={styles.recurringToggle}
          onPress={() => setIsRecurring(!isRecurring)}
        >
          <View style={styles.recurringLeft}>
            <MaterialIcons name="repeat" size={24} color={theme.colors.textSecondary} />
            <Text style={styles.recurringText}>Recurring Transaction</Text>
          </View>
          <View
            style={[
              styles.toggle,
              isRecurring && styles.toggleActive,
            ]}
          >
            <View style={[styles.toggleDot, isRecurring && styles.toggleDotActive]} />
          </View>
        </TouchableOpacity>

        {/* Save Button */}
        <Button
          title={editingTransaction ? 'Update Transaction' : 'Save Transaction'}
          onPress={handleSave}
          loading={loading}
          style={styles.saveButton}
        />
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
  content: {
    padding: theme.spacing.lg,
  },
  typeSelector: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: 4,
    marginBottom: theme.spacing.lg,
  },
  typeButton: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    borderRadius: theme.borderRadius.sm,
  },
  typeButtonActive: {
    backgroundColor: theme.colors.primary,
  },
  typeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  typeButtonTextActive: {
    color: '#fff',
  },
  amountContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  amountCurrency: {
    fontSize: 18,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  amountInput: {
    fontSize: 48,
    fontWeight: '700',
    textAlign: 'center',
  },
  section: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  accountChip: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    marginRight: theme.spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  accountChipActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '10',
  },
  accountChipText: {
    marginLeft: theme.spacing.sm,
    fontSize: 14,
    color: theme.colors.text,
  },
  addAccountChip: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    borderStyle: 'dashed',
  },
  addAccountText: {
    marginLeft: theme.spacing.sm,
    fontSize: 14,
    color: theme.colors.primary,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.sm,
    paddingRight: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  categoryChipActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '10',
  },
  categoryChipText: {
    marginLeft: theme.spacing.sm,
    fontSize: 14,
    color: theme.colors.text,
  },
  addCategoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.sm,
    paddingRight: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    borderStyle: 'dashed',
  },
  addCategoryText: {
    marginLeft: theme.spacing.sm,
    fontSize: 14,
    color: theme.colors.primary,
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.lg,
  },
  dateText: {
    flex: 1,
    marginLeft: theme.spacing.md,
    fontSize: 16,
    color: theme.colors.text,
  },
  receiptContainer: {
    position: 'relative',
  },
  receiptImage: {
    width: '100%',
    height: 200,
    borderRadius: theme.borderRadius.md,
  },
  removeReceipt: {
    position: 'absolute',
    top: theme.spacing.sm,
    right: theme.spacing.sm,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  receiptButtons: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  receiptButton: {
    flex: 1,
  },
  recurringToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.lg,
  },
  recurringLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recurringText: {
    marginLeft: theme.spacing.md,
    fontSize: 16,
    color: theme.colors.text,
  },
  toggle: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.border,
    padding: 2,
  },
  toggleActive: {
    backgroundColor: theme.colors.primary,
  },
  toggleDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#fff',
    transform: [{ translateX: 0 }],
  },
  toggleDotActive: {
    transform: [{ translateX: 22 }],
  },
  saveButton: {
    marginBottom: theme.spacing.xl,
  },
});
