import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { useAccounts } from '../../hooks/useAccounts';
import { Header, Input, Button, theme, Card, CategoryIcon } from '../../components/ui';
import { MaterialIcons } from '@expo/vector-icons';
import { ACCOUNT_TYPES, TRANSACTION_ICONS } from '../../constants';

interface AddAccountScreenProps {
  navigation: any;
  route?: { params?: { account?: any } };
}

const PRESET_COLORS = [
  '#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
  '#EC4899', '#14B8A6', '#F97316', '#84CC16', '#06B6D4',
];

export const AddAccountScreen: React.FC<AddAccountScreenProps> = ({ navigation, route }) => {
  const editingAccount = route?.params?.account;
  const { createAccount, editAccount, removeAccount, loading } = useAccounts();

  const [name, setName] = useState(editingAccount?.name || '');
  const [type, setType] = useState(editingAccount?.type || 'cash');
  const [balance, setBalance] = useState(editingAccount?.balance?.toString() || '0');
  const [selectedIcon, setSelectedIcon] = useState(editingAccount?.icon || 'account-balance');
  const [selectedColor, setSelectedColor] = useState(editingAccount?.color || PRESET_COLORS[0]);
  const [note, setNote] = useState(editingAccount?.note || '');
  const [showIcons, setShowIcons] = useState(false);

  const handleSave = async () => {
    if (!name) {
      Alert.alert('Error', 'Please enter an account name');
      return;
    }

    const accountData = {
      name,
      type,
      icon: selectedIcon,
      color: selectedColor,
      balance: parseFloat(balance) || 0,
      currency: 'USD',
      note: note || undefined,
      isArchived: false,
    };

    try {
      if (editingAccount) {
        await editAccount(editingAccount.id, accountData);
      } else {
        await createAccount(accountData);
      }
      navigation.goBack();
    } catch (error) {
      console.error('Error saving account:', error);
    }
  };

  const handleDelete = () => {
    if (!editingAccount) return;
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete this account? This will not delete associated transactions.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await removeAccount(editingAccount.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const filteredIcons = TRANSACTION_ICONS.filter((icon) =>
    icon.includes(type) || ['account', 'wallet', 'money', 'card'].some((term) => icon.includes(term))
  );

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title={editingAccount ? 'Edit Account' : 'Add Account'}
        onBack={() => navigation.goBack()}
        rightAction={
          editingAccount
            ? { icon: 'delete', onPress: handleDelete }
            : undefined
        }
      />

      <ScrollView style={styles.content}>
        {/* Name */}
        <Input
          label="Account Name"
          placeholder="e.g., Main Checking"
          value={name}
          onChangeText={setName}
          icon="account-balance"
        />

        {/* Type */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Type</Text>
          <View style={styles.typeGrid}>
            {ACCOUNT_TYPES.map((accountType) => (
              <TouchableOpacity
                key={accountType.value}
                style={[
                  styles.typeChip,
                  type === accountType.value && styles.typeChipActive,
                ]}
                onPress={() => setType(accountType.value)}
              >
                <MaterialIcons
                  name={accountType.icon as any}
                  size={24}
                  color={type === accountType.value ? '#fff' : theme.colors.textSecondary}
                />
                <Text
                  style={[
                    styles.typeChipText,
                    type === accountType.value && styles.typeChipTextActive,
                  ]}
                >
                  {accountType.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Initial Balance */}
        <Input
          label="Current Balance"
          placeholder="0.00"
          value={balance}
          onChangeText={setBalance}
          keyboardType="decimal-pad"
          icon="attach-money"
        />

        {/* Icon Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Icon</Text>
          <TouchableOpacity
            style={styles.iconPreview}
            onPress={() => setShowIcons(!showIcons)}
          >
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: selectedColor + '20' },
              ]}
            >
              <MaterialIcons name={selectedIcon as any} size={32} color={selectedColor} />
            </View>
            <Text style={styles.iconChangeText}>Tap to change</Text>
            <MaterialIcons
              name={showIcons ? 'expand-less' : 'expand-more'}
              size={24}
              color={theme.colors.textSecondary}
            />
          </TouchableOpacity>

          {showIcons && (
            <View style={styles.iconGrid}>
              {filteredIcons.slice(0, 20).map((icon) => (
                <TouchableOpacity
                  key={icon}
                  style={[
                    styles.iconItem,
                    selectedIcon === icon && styles.iconItemActive,
                  ]}
                  onPress={() => {
                    setSelectedIcon(icon);
                    setShowIcons(false);
                  }}
                >
                  <MaterialIcons name={icon as any} size={24} color={theme.colors.textSecondary} />
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Color Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Color</Text>
          <View style={styles.colorGrid}>
            {PRESET_COLORS.map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorItem,
                  { backgroundColor: color },
                  selectedColor === color && styles.colorItemActive,
                ]}
                onPress={() => setSelectedColor(color)}
              >
                {selectedColor === color && (
                  <MaterialIcons name="check" size={20} color="#fff" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Note */}
        <Input
          label="Note (Optional)"
          placeholder="Add a note..."
          value={note}
          onChangeText={setNote}
          multiline
          numberOfLines={2}
        />

        {/* Save Button */}
        <Button
          title={editingAccount ? 'Update Account' : 'Save Account'}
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
  section: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: 'transparent',
    minWidth: 140,
  },
  typeChipActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '10',
  },
  typeChipText: {
    marginLeft: theme.spacing.sm,
    fontSize: 14,
    color: theme.colors.text,
  },
  typeChipTextActive: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  iconPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconChangeText: {
    flex: 1,
    marginLeft: theme.spacing.md,
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.md,
  },
  iconItem: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  iconItemActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '10',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  colorItem: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  colorItemActive: {
    borderColor: theme.colors.text,
  },
  saveButton: {
    marginBottom: theme.spacing.xl,
  },
});
