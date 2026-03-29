import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { AppNavigator } from './src/navigation/AppNavigator';
import { useAppStore } from './store/appStore';
import { sqliteService } from './services/sqliteService';
import { useSync } from './hooks/useSync';

function AppContent() {
  const { isLoading, setLoading, hasCompletedOnboarding } = useAppStore();
  const { syncFromCloud } = useSync();

  useEffect(() => {
    const init = async () => {
      try {
        // Initialize SQLite database
        await sqliteService.init();
        
        // Load initial data from local storage
        const accounts = await sqliteService.getAccounts();
        const categories = await sqliteService.getCategories();
        const transactions = await sqliteService.getTransactions();
        
        // If no categories exist, create default ones
        if (categories.length === 0 && hasCompletedOnboarding) {
          const { createDefaultCategories } = await import('./utils/defaultData');
          await createDefaultCategories();
        }

        // Sync from cloud if online
        await syncFromCloud();
      } catch (error) {
        console.error('App initialization error:', error);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [setLoading, syncFromCloud, hasCompletedOnboarding]);

  if (isLoading) {
    return null; // Or return a loading screen component
  }

  return <AppNavigator />;
}

export default function App() {
  const colorScheme = useColorScheme();

  return (
    <SafeAreaProvider>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <AppContent />
    </SafeAreaProvider>
  );
}
