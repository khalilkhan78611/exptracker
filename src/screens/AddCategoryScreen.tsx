import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { useCategories } from '../../hooks/useCategories';
import { Header, Input, Button, theme, CategoryIcon } from '../../components/ui';
import { MaterialIcons } from '@expo/vector-icons';
import { TRANSACTION_ICONS } from '../../constants';
import { TransactionType } from '../../types';

interface AddCategoryScreenProps {
  navigation: any;
  route?: { params?: { category?: any; type?: TransactionType } };
}

const PRESET_COLORS = [
  '#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
  '#EC4899', '#14B8A6', '#F97316', '#84CC16', '#06B6D4',
  '#A855F7', '#E11D48', '#0EA5E9', '#22C55E', '#EAB308',
];

export const AddCategoryScreen: React.FC<AddCategoryScreenProps> = ({ navigation, route }) => {
  const editingCategory = route?.params?.category;
  const initialType = route?.params?.type || 'expense';
  const { createCategory, editCategory, removeCategory, loading } = useCategories();

  const [name, setName] = useState(editingCategory?.name || '');
  const [type, setType] = useState<TransactionType>(editingCategory?.type || initialType);
  const [selectedIcon, setSelectedIcon] = useState(editingCategory?.icon || 'help');
  const [selectedColor, setSelectedColor] = useState(editingCategory?.color || PRESET_COLORS[0]);
  const [showIcons, setShowIcons] = useState(false);

  const handleSave = async () => {
    if (!name) {
      Alert.alert('Error', 'Please enter a category name');
      return;
    }

    const categoryData = {
      name,
      type,
      icon: selectedIcon,
      color: selectedColor,
      isDefault: false,
    };

    try {
      if (editingCategory) {
        await editCategory(editingCategory.id, categoryData);
      } else {
        await createCategory(categoryData);
      }
      navigation.goBack();
    } catch (error) {
      console.error('Error saving category:', error);
    }
  };

  const handleDelete = () => {
    if (!editingCategory || editingCategory.isDefault) {
      Alert.alert('Cannot Delete', 'Default categories cannot be deleted.');
      return;
    }
    Alert.alert(
      'Delete Category',
      'Are you sure you want to delete this category?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await removeCategory(editingCategory.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title={editingCategory ? 'Edit Category' : 'Add Category'}
        onBack={() => navigation.goBack()}
        rightAction={
          editingCategory && !editingCategory.isDefault
            ? { icon: 'delete', onPress: handleDelete }
            : undefined
        }
      />

      <ScrollView style={styles.content}>
        {/* Name */}
        <Input
          label="Category Name"
          placeholder="e.g., Transportation"
          value={name}
          onChangeText={setName}
          icon="category"
        />

        {/* Type Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Type</Text>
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
        </View>

        {/* Icon Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Icon</Text>
          <TouchableOpacity
            style={styles.iconPreview}
            onPress={() => setShowIcons(!showIcons)}
          >
            <CategoryIcon icon={selectedIcon} color={selectedColor} size="md" />
            <Text style={styles.iconChangeText}>Tap to change icon</Text>
            <MaterialIcons
              name={showIcons ? 'expand-less' : 'expand-more'}
              size={24}
              color={theme.colors.textSecondary}
            />
          </TouchableOpacity>

          {showIcons && (
            <View style={styles.iconGrid}>
              {TRANSACTION_ICONS.slice(0, 30).map((icon) => (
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

        {/* Preview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preview</Text>
          <View style={styles.preview}>
            <CategoryIcon icon={selectedIcon} color={selectedColor} size="lg" />
            <Text style={styles.previewText}>{name || 'Category Name'}</Text>
          </View>
        </View>

        {/* Save Button */}
        <Button
          title={editingCategory ? 'Update Category' : 'Save Category'}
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
  typeSelector: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: 4,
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
  iconPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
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
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
  },
  previewText: {
    marginLeft: theme.spacing.md,
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
  },
  saveButton: {
    marginBottom: theme.spacing.xl,
  },
});
