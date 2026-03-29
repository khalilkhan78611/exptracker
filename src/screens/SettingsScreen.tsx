import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Switch, Alert } from 'react-native';
import { useAppStore } from '../../store/appStore';
import { authService } from '../../services/authService';
import { Header, Input, Button, theme, Card } from '../../components/ui';
import { MaterialIcons } from '@expo/vector-icons';
import { CURRENCIES } from '../../constants';

export const SettingsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, updateUserProfile } = useAppStore();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [monthlyBudget, setMonthlyBudget] = useState(user?.monthlyBudget?.toString() || '');
  const [notificationsEnabled, setNotificationsEnabled] = useState(user?.notificationsEnabled ?? true);
  const [saving, setSaving] = useState(false);

  const currentCurrency = CURRENCIES.find((c) => c.code === user?.currency) || CURRENCIES[0];

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const updates = {
        displayName: displayName || undefined,
        monthlyBudget: monthlyBudget ? parseFloat(monthlyBudget) : undefined,
        notificationsEnabled,
      };
      await authService.updateUserProfile(user.id, updates);
      updateUserProfile(updates);
      Alert.alert('Success', 'Settings saved successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const settingItems = [
    {
      icon: 'attach-money',
      title: 'Currency',
      value: `${currentCurrency.flag} ${currentCurrency.code} (${currentCurrency.symbol})`,
      onPress: () => navigation.navigate('Onboarding'),
    },
    {
      icon: 'palette',
      title: 'Theme',
      value: user?.theme === 'dark' ? 'Dark' : user?.theme === 'light' ? 'Light' : 'System',
      onPress: () => {},
    },
    {
      icon: 'language',
      title: 'Language',
      value: 'English',
      onPress: () => {},
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Settings" onBack={() => navigation.goBack()} />

      <ScrollView style={styles.content}>
        {/* Profile Settings */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Profile</Text>
          <Input
            label="Display Name"
            value={displayName}
            onChangeText={setDisplayName}
            icon="person"
          />
        </Card>

        {/* Budget Settings */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Budget</Text>
          <Input
            label="Monthly Budget"
            value={monthlyBudget}
            onChangeText={setMonthlyBudget}
            keyboardType="decimal-pad"
            icon="account-balance-wallet"
            placeholder="0.00"
          />
        </Card>

        {/* Preferences */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Preferences</Text>
          {settingItems.map((item) => (
            <TouchableOpacity key={item.title} style={styles.settingItem} onPress={item.onPress}>
              <View style={styles.settingLeft}>
                <MaterialIcons name={item.icon as any} size={24} color={theme.colors.textSecondary} />
                <Text style={styles.settingTitle}>{item.title}</Text>
              </View>
              <View style={styles.settingRight}>
                <Text style={styles.settingValue}>{item.value}</Text>
                <MaterialIcons name="chevron-right" size={24} color={theme.colors.textMuted} />
              </View>
            </TouchableOpacity>
          ))}

          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <MaterialIcons name="notifications" size={24} color={theme.colors.textSecondary} />
              <Text style={styles.settingTitle}>Notifications</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
            />
          </View>
        </Card>

        {/* Data Management */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Data</Text>
          <TouchableOpacity style={styles.settingItem} onPress={() => navigation.navigate('Export')}>
            <View style={styles.settingLeft}>
              <MaterialIcons name="file-download" size={24} color={theme.colors.textSecondary} />
              <Text style={styles.settingTitle}>Export Data</Text>
            </View>
            <MaterialIcons name="chevron-right" size={24} color={theme.colors.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <MaterialIcons name="backup" size={24} color={theme.colors.textSecondary} />
              <Text style={styles.settingTitle}>Backup & Restore</Text>
            </View>
            <MaterialIcons name="chevron-right" size={24} color={theme.colors.textMuted} />
          </TouchableOpacity>
        </Card>

        {/* Save Button */}
        <Button
          title="Save Changes"
          onPress={handleSave}
          loading={saving}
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
  card: {
    marginBottom: theme.spacing.md,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingTitle: {
    marginLeft: theme.spacing.md,
    fontSize: 16,
    color: theme.colors.text,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingValue: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginRight: theme.spacing.sm,
  },
  saveButton: {
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.xl,
  },
});
