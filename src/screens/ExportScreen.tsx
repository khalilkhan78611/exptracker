import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, SafeAreaView, Alert, Share } from 'react-native';
import { useAppStore } from '../../store/appStore';
import { sqliteService } from '../../services/sqliteService';
import { Header, Button, theme, Card } from '../../components/ui';
import { MaterialIcons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import Papa from 'papaparse';

export const ExportScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { transactions, categories, accounts, user } = useAppStore();
  const [exporting, setExporting] = useState(false);
  const currency = user?.currency || 'USD';

  const exportToCSV = async () => {
    setExporting(true);
    try {
      const exportData = transactions.map((t) => ({
        Date: t.date.toISOString(),
        Type: t.type,
        Category: categories.find((c) => c.id === t.categoryId)?.name || 'Unknown',
        Account: accounts.find((a) => a.id === t.accountId)?.name || 'Unknown',
        Amount: t.amount,
        Currency: currency,
        Note: t.note || '',
        Receipt: t.receiptUrl ? 'Yes' : 'No',
      }));

      const csv = Papa.unparse(exportData);
      const filename = `expenses_${new Date().toISOString().split('T')[0]}.csv`;
      const filePath = `${FileSystem.documentDirectory}${filename}`;

      await FileSystem.writeAsStringAsync(filePath, csv);

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(filePath, {
          mimeType: 'text/csv',
          dialogTitle: 'Export Expenses',
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to export CSV');
    } finally {
      setExporting(false);
    }
  };

  const exportToPDF = async () => {
    setExporting(true);
    try {
      // For a production app, you would use a library like react-native-html-to-pdf or jspdf
      // This is a placeholder implementation
      Alert.alert('PDF Export', 'PDF export would be implemented here with a PDF generation library');
    } catch (error) {
      Alert.alert('Error', 'Failed to export PDF');
    } finally {
      setExporting(false);
    }
  };

  const generateSummary = () => {
    const totalIncome = transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      totalTransactions: transactions.length,
      totalIncome,
      totalExpense,
      netBalance: totalIncome - totalExpense,
      accounts: accounts.length,
      categories: categories.length,
    };
  };

  const summary = generateSummary();

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Export Data" onBack={() => navigation.goBack()} />

      <ScrollView style={styles.content}>
        {/* Summary Card */}
        <Card style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Data Summary</Text>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{summary.totalTransactions}</Text>
              <Text style={styles.summaryLabel}>Transactions</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{summary.accounts}</Text>
              <Text style={styles.summaryLabel}>Accounts</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{summary.categories}</Text>
              <Text style={styles.summaryLabel}>Categories</Text>
            </View>
          </View>
        </Card>

        {/* Export Options */}
        <Text style={styles.sectionTitle}>Export Options</Text>

        <TouchableOpacity style={styles.exportOption} onPress={exportToCSV}>
          <View style={[styles.exportIcon, { backgroundColor: theme.colors.success + '20' }]}>
            <MaterialIcons name="table-chart" size={28} color={theme.colors.success} />
          </View>
          <View style={styles.exportInfo}>
            <Text style={styles.exportTitle}>Export as CSV</Text>
            <Text style={styles.exportDescription}>
              Export all transactions as a CSV file for use in Excel or Google Sheets
            </Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color={theme.colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.exportOption} onPress={exportToPDF}>
          <View style={[styles.exportIcon, { backgroundColor: theme.colors.error + '20' }]}>
            <MaterialIcons name="picture-as-pdf" size={28} color={theme.colors.error} />
          </View>
          <View style={styles.exportInfo}>
            <Text style={styles.exportTitle}>Export as PDF</Text>
            <Text style={styles.exportDescription}>
              Generate a PDF report with charts and summaries
            </Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color={theme.colors.textMuted} />
        </TouchableOpacity>

        {/* Backup Option */}
        <Card style={styles.backupCard}>
          <View style={styles.backupHeader}>
            <MaterialIcons name="cloud-upload" size={24} color={theme.colors.primary} />
            <Text style={styles.backupTitle}>Cloud Backup</Text>
          </View>
          <Text style={styles.backupDescription}>
            Your data is automatically synced to the cloud when you're online. You can also manually sync at any time.
          </Text>
          <Button
            title="Sync Now"
            onPress={() => {}}
            variant="outline"
            style={styles.syncButton}
          />
        </Card>

        {/* Data Safety Note */}
        <View style={styles.safetyNote}>
          <MaterialIcons name="security" size={20} color={theme.colors.textMuted} />
          <Text style={styles.safetyText}>
            Your data is stored securely on your device and synced to your private cloud account.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

import { Text, TouchableOpacity } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: theme.spacing.lg,
  },
  summaryCard: {
    marginBottom: theme.spacing.lg,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text,
  },
  summaryLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  exportOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.md,
  },
  exportIcon: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exportInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
    marginRight: theme.spacing.sm,
  },
  exportTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  exportDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  backupCard: {
    marginTop: theme.spacing.md,
  },
  backupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  backupTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginLeft: theme.spacing.sm,
  },
  backupDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 20,
    marginBottom: theme.spacing.md,
  },
  syncButton: {
    width: '100%',
  },
  safetyNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: theme.spacing.lg,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
  },
  safetyText: {
    flex: 1,
    marginLeft: theme.spacing.sm,
    fontSize: 12,
    color: theme.colors.textSecondary,
    lineHeight: 18,
  },
});
