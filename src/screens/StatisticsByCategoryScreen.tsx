import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  useWindowDimensions 
} from 'react-native';
import { useRoute, useTheme, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import { Task } from '../models/Task';

type StatisticsRouteProp = RouteProp<RootStackParamList, 'StatisticsByCategory'>;

export default function StatisticsByCategoryScreen() {
  const route = useRoute<StatisticsRouteProp>();
  const { colors } = useTheme();
  const { tasks } = route.params;

  // Group tasks by category
  const tasksByCategory: { [key: string]: Task[] } = {};
  tasks.forEach(task => {
    if (!tasksByCategory[task.category]) {
      tasksByCategory[task.category] = [];
    }
    tasksByCategory[task.category].push(task);
  });

  const categories = Object.keys(tasksByCategory);

  const renderHeader = () => (
    <View style={[styles.row, styles.headerRow, { borderBottomColor: colors.border }]}>
      <Text style={[styles.cell, styles.headerText, { color: colors.text }]}>Category</Text>
      <Text style={[styles.cell, styles.headerText, { color: colors.text }]}>Total</Text>
      <Text style={[styles.cell, styles.headerText, { color: colors.text }]}>Pending</Text>
      <Text style={[styles.cell, styles.headerText, { color: colors.text }]}>Done</Text>
    </View>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView horizontal contentContainerStyle={styles.table}>
        <View>
          {renderHeader()}
          {categories.map((category) => {
            const categoryTasks = tasksByCategory[category];
            const total = categoryTasks.length;
            const pending = categoryTasks.filter(t => !t.isCompleted).length;
            const completed = total - pending;

            return (
              <View key={category} style={[styles.row, { borderBottomColor: colors.border }]}>
                <Text style={[styles.cell, { color: colors.text }]}>{category}</Text>
                <Text style={[styles.cell, { color: colors.text }]}>{total}</Text>
                <Text style={[styles.cell, { color: colors.text }]}>{pending}</Text>
                <Text style={[styles.cell, { color: colors.text }]}>{completed}</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 8,
  },
  table: {
    minWidth: '100%',
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingVertical: 12,
  },
  headerRow: {
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  cell: {
    width: 100,
    paddingHorizontal: 8,
    textAlign: 'center',
  },
  headerText: {
    fontWeight: 'bold',
  },
});
