import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TextInput, 
  TouchableOpacity, 
  Switch, 
  Modal, 
  Alert,
  ScrollView
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { useNavigation, useTheme } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Search, Filter, Plus, Trash2, CheckSquare, Square } from 'lucide-react-native';
import { format } from 'date-fns';
import { RootStackParamList } from '../../App';
import { Task, Category, FilterStatus } from '../models/Task';
import { StorageService } from '../services/StorageService';
import { NotificationService } from '../services/NotificationService';
import Checkbox from 'expo-checkbox';

interface Props {
  isDarkMode: boolean;
  onThemeChange: (value: boolean) => void;
}

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'TaskList'>;

const PREDEFINED_CATEGORIES: Category[] = ['Other', 'Work', 'Personal', 'Shopping'];
const PREDEFINED_FILTERS: FilterStatus[] = ['All', 'Pending', 'Completed'];

export default function TaskListScreen({ isDarkMode, onThemeChange }: Props) {
  const navigation = useNavigation<NavigationProp>();
  const { colors } = useTheme();
  
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);

  useEffect(() => {
    const init = async () => {
      await NotificationService.initialize();
      await NotificationService.requestPermissions();
      await loadFilters();
      await loadTasks();
    };
    init();
  }, []);

  const loadTasks = async () => {
    const loadedTasks = await StorageService.loadTasks();
    setTasks(loadedTasks);
    applyFilters(loadedTasks, searchQuery, selectedFilters, selectedCategories);
  };

  const loadFilters = async () => {
    const filters = await StorageService.loadFilterPreferences();
    const categories = await StorageService.loadCategoryPreferences();
    setSelectedFilters(filters);
    setSelectedCategories(categories);
  };

  const applyFilters = (
    allTasks: Task[], 
    query: string, 
    filters: string[], 
    categories: string[]
  ) => {
    let result = allTasks;

    // Search
    if (query) {
      result = result.filter(t => t.title.toLowerCase().includes(query.toLowerCase()));
    }

    // Status Filter
    if (filters.length > 0) {
      if (filters.includes('Pending')) {
        result = result.filter(t => !t.isCompleted);
      }
      if (filters.includes('Completed')) {
        result = result.filter(t => t.isCompleted);
      }
    }

    // Category Filter
    if (categories.length > 0) {
      result = result.filter(t => categories.includes(t.category));
    }

    setFilteredTasks(result);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    applyFilters(tasks, query, selectedFilters, selectedCategories);
  };

  const toggleTaskCompletion = async (taskId: string) => {
    const updatedTasks = tasks.map(t => 
      t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t
    );
    setTasks(updatedTasks);
    applyFilters(updatedTasks, searchQuery, selectedFilters, selectedCategories);
    await StorageService.saveTasks(updatedTasks);
    
    if (updatedTasks.find(t => t.id === taskId)?.isCompleted) {
      await NotificationService.cancelNotification(taskId);
    }
  };

  const deleteTask = async (taskId: string) => {
    const updatedTasks = tasks.filter(t => t.id !== taskId);
    setTasks(updatedTasks);
    applyFilters(updatedTasks, searchQuery, selectedFilters, selectedCategories);
    await StorageService.saveTasks(updatedTasks);
    await NotificationService.cancelNotification(taskId);
  };

  const addTask = async (title: string, description: string | undefined, dueDate: Date, category: string) => {
    const taskId = Date.now().toString();
    const newTask: Task = {
      id: taskId,
      title,
      description,
      dueDate,
      isCompleted: false,
      category
    };
    const updatedTasks = [...tasks, newTask];
    setTasks(updatedTasks);
    applyFilters(updatedTasks, searchQuery, selectedFilters, selectedCategories);
    await StorageService.saveTasks(updatedTasks);
    
    await NotificationService.showImmediateNotification(taskId, title);
    await NotificationService.scheduleNotification(taskId, title, dueDate);
  };

  const editTask = (task: Task) => {
    navigation.navigate('TaskCreation', {
      initialTitle: task.title,
      initialDescription: task.description,
      initialDueDate: task.dueDate.toISOString(),
      initialCategory: task.category,
      onSave: async (title, description, dueDate, category) => {
        const updatedTasks = tasks.map(t => 
          t.id === task.id ? { ...t, title, description, dueDate, category } : t
        );
        setTasks(updatedTasks);
        applyFilters(updatedTasks, searchQuery, selectedFilters, selectedCategories);
        await StorageService.saveTasks(updatedTasks);
        
        await NotificationService.scheduleNotification(task.id, title, dueDate);
      }
    });
  };

  const openFilter = () => setIsFilterModalVisible(true);

  const saveFiltersAndClose = async () => {
    applyFilters(tasks, searchQuery, selectedFilters, selectedCategories);
    await StorageService.saveFilterPreferences(selectedFilters);
    await StorageService.saveCategoryPreferences(selectedCategories);
    setIsFilterModalVisible(false);
  };

  const clearFilters = async () => {
    setSelectedFilters([]);
    setSelectedCategories([]);
    applyFilters(tasks, searchQuery, [], []);
    await StorageService.saveFilterPreferences([]);
    await StorageService.saveCategoryPreferences([]);
    setIsFilterModalVisible(false);
  };

  const totalCount = filteredTasks.length;
  const pendingCount = filteredTasks.filter(t => !t.isCompleted).length;
  const completedCount = filteredTasks.filter(t => t.isCompleted).length;

  const renderRightActions = (taskId: string) => (
    <TouchableOpacity 
      style={styles.deleteAction} 
      onPress={() => deleteTask(taskId)}
    >
      <Trash2 size={24} color="white" {...({} as any)} />
    </TouchableOpacity>
  );

  const renderTask = ({ item }: { item: Task }) => (
    <Swipeable
      renderRightActions={() => renderRightActions(item.id)}
      onSwipeableOpen={(direction) => {
        if (direction === 'right') {
          deleteTask(item.id);
        }
      }}
    >
      <TouchableOpacity 
        style={[styles.taskItem, { borderBottomColor: colors.border, backgroundColor: colors.card }]} 
        onPress={() => editTask(item)}
      >
        <View style={styles.taskInfo}>
          <Text style={[styles.taskTitle, { color: colors.text }]}>{item.title}</Text>
          <Text style={styles.taskSubtitle}>
            Due: {format(item.dueDate, 'MM/dd/yyyy hh:mm a')}
          </Text>
          <Text style={styles.taskCategory}>Category: {item.category}</Text>
        </View>
        <View style={styles.taskActions}>
          <Checkbox
            value={item.isCompleted}
            onValueChange={() => toggleTaskCompletion(item.id)}
            color={item.isCompleted ? '#4630EB' : undefined}
            style={styles.checkbox}
          />
        </View>
      </TouchableOpacity>
    </Swipeable>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Task Manager</Text>
        <Switch value={isDarkMode} onValueChange={onThemeChange} />
      </View>

      <View style={styles.searchBar}>
        <Search size={20} color="grey" style={styles.searchIcon} {...({} as any)} />
        <TextInput
          style={[styles.searchInput, { color: colors.text, borderColor: colors.border }]}
          placeholder="Search tasks by title..."
          placeholderTextColor="grey"
          value={searchQuery}
          onChangeText={handleSearch}
        />
        <TouchableOpacity onPress={openFilter} style={styles.filterButton}>
          <Filter size={24} color={colors.primary} {...({} as any)} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={styles.statsContainer}
        onLongPress={() => navigation.navigate('StatisticsByCategory', { tasks })}
      >
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Total Tasks</Text>
          <Text style={styles.statValue}>{totalCount}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Pending Tasks</Text>
          <Text style={styles.statValue}>{pendingCount}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Completed Tasks</Text>
          <Text style={styles.statValue}>{completedCount}</Text>
        </View>
      </TouchableOpacity>

      <FlatList
        data={filteredTasks}
        renderItem={renderTask}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
      />

      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('TaskCreation', { onSave: addTask })}
      >
        <Plus size={30} color="white" {...({} as any)} />
      </TouchableOpacity>

      <Modal
        visible={isFilterModalVisible}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: isDarkMode ? '#1c1c1e' : 'white' }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Filter Options</Text>
            
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Select Status</Text>
            <View style={styles.filterOptions}>
              {PREDEFINED_FILTERS.map(filter => (
                <TouchableOpacity 
                  key={filter}
                  style={[
                    styles.filterChip, 
                    selectedFilters.includes(filter) && styles.selectedChip
                  ]}
                  onPress={() => {
                    if (selectedFilters.includes(filter)) {
                      setSelectedFilters(selectedFilters.filter(f => f !== filter));
                    } else {
                      setSelectedFilters([...selectedFilters, filter]);
                    }
                  }}
                >
                  <Text style={{ color: selectedFilters.includes(filter) ? 'white' : colors.text }}>
                    {filter}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.sectionTitle, { color: colors.text }]}>Select Category</Text>
            <View style={styles.filterOptions}>
              {PREDEFINED_CATEGORIES.map(cat => (
                <TouchableOpacity 
                  key={cat}
                  style={[
                    styles.filterChip, 
                    selectedCategories.includes(cat) && styles.selectedChip
                  ]}
                  onPress={() => {
                    if (selectedCategories.includes(cat)) {
                      setSelectedCategories(selectedCategories.filter(c => c !== cat));
                    } else {
                      setSelectedCategories([...selectedCategories, cat]);
                    }
                  }}
                >
                  <Text style={{ color: selectedCategories.includes(cat) ? 'white' : colors.text }}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity onPress={clearFilters}>
                <Text style={styles.actionText}>Clear</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={saveFiltersAndClose}>
                <Text style={[styles.actionText, { color: colors.primary }]}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  searchIcon: {
    position: 'absolute',
    left: 28,
    zIndex: 1,
  },
  searchInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderRadius: 8,
    paddingLeft: 40,
    paddingRight: 12,
  },
  filterButton: {
    marginLeft: 12,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#007AFF',
    padding: 16,
    marginVertical: 8,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    color: 'white',
    fontSize: 12,
  },
  statValue: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  listContent: {
    paddingBottom: 80,
  },
  taskItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  taskInfo: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  taskSubtitle: {
    color: 'grey',
    fontSize: 14,
    marginTop: 4,
  },
  taskCategory: {
    color: 'grey',
    fontSize: 12,
    marginTop: 2,
  },
  taskActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deleteAction: {
    backgroundColor: 'red',
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    height: '100%',
  },
  checkbox: {
    marginRight: 16,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    backgroundColor: '#007AFF',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    padding: 20,
    borderRadius: 12,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 8,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  selectedChip: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 20,
    marginTop: 24,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '500',
  }
});
