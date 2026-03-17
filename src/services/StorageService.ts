import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task } from '../models/Task';

const TASKS_KEY = 'tasks';
const SEARCH_QUERY_KEY = 'searchQuery';
const SELECTED_FILTER_KEY = 'selectedFilter';
const SELECTED_CATEGORY_KEY = 'selectedCategory';
const DARK_MODE_KEY = 'darkMode';

export const StorageService = {
  saveTasks: async (tasks: Task[]): Promise<void> => {
    try {
      const jsonValue = JSON.stringify(tasks);
      await AsyncStorage.setItem(TASKS_KEY, jsonValue);
    } catch (e) {
      console.error('Error saving tasks', e);
    }
  },

  loadTasks: async (): Promise<Task[]> => {
    try {
      const jsonValue = await AsyncStorage.getItem(TASKS_KEY);
      if (jsonValue !== null) {
        const tasks = JSON.parse(jsonValue);
        // Convert date strings back to Date objects
        return tasks.map((task: any) => ({
          ...task,
          dueDate: new Date(task.dueDate),
        }));
      }
      return [];
    } catch (e) {
      console.error('Error loading tasks', e);
      return [];
    }
  },

  saveFilterPreferences: async (selectedFilter: string[]): Promise<void> => {
    await AsyncStorage.setItem(SELECTED_FILTER_KEY, JSON.stringify(selectedFilter));
  },

  loadFilterPreferences: async (): Promise<string[]> => {
    const jsonValue = await AsyncStorage.getItem(SELECTED_FILTER_KEY);
    return jsonValue ? JSON.parse(jsonValue) : [];
  },

  saveCategoryPreferences: async (selectedCategory: string[]): Promise<void> => {
    await AsyncStorage.setItem(SELECTED_CATEGORY_KEY, JSON.stringify(selectedCategory));
  },

  loadCategoryPreferences: async (): Promise<string[]> => {
    const jsonValue = await AsyncStorage.getItem(SELECTED_CATEGORY_KEY);
    return jsonValue ? JSON.parse(jsonValue) : [];
  },

  saveThemePreference: async (isDarkMode: boolean): Promise<void> => {
    await AsyncStorage.setItem(DARK_MODE_KEY, JSON.stringify(isDarkMode));
  },

  loadThemePreference: async (): Promise<boolean> => {
    const jsonValue = await AsyncStorage.getItem(DARK_MODE_KEY);
    return jsonValue ? JSON.parse(jsonValue) : false;
  }
};
