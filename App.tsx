import React, { useState, useEffect } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import TaskListScreen from './src/screens/TaskListScreen';
import TaskCreationScreen from './src/screens/TaskCreationScreen';
import StatisticsByCategoryScreen from './src/screens/StatisticsByCategoryScreen';
import { StorageService } from './src/services/StorageService';
import { Task } from './src/models/Task';

export type RootStackParamList = {
  TaskList: undefined;
  TaskCreation: {
    onSave: (title: string, description: string | undefined, dueDate: Date, category: string) => void;
    initialTitle?: string;
    initialDescription?: string;
    initialDueDate?: string;
    initialCategory?: string;
  };
  StatisticsByCategory: { tasks: Task[] };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    StorageService.loadThemePreference().then(setIsDarkMode);
  }, []);

  const toggleTheme = (value: boolean) => {
    setIsDarkMode(value);
    StorageService.saveThemePreference(value);
  };

  const theme = isDarkMode ? DarkTheme : DefaultTheme;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer theme={theme}>
        <Stack.Navigator
          screenOptions={{
            headerStyle: {
              backgroundColor: isDarkMode ? '#1c1c1e' : '#f2f2f7',
            },
            headerTintColor: isDarkMode ? '#ffffff' : '#000000',
          }}
        >
          <Stack.Screen name="TaskList" options={{ title: 'Task Manager' }}>
            {(props) => (
              <TaskListScreen {...props} isDarkMode={isDarkMode} onThemeChange={toggleTheme} />
            )}
          </Stack.Screen>
          <Stack.Screen
            name="TaskCreation"
            component={TaskCreationScreen}
            options={{ title: 'New Task' }}
          />
          <Stack.Screen
            name="StatisticsByCategory"
            component={StatisticsByCategoryScreen}
            options={{ title: 'Statistics by Category' }}
          />
        </Stack.Navigator>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
