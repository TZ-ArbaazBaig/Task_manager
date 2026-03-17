import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ScrollView,
  Platform,
  Alert
} from 'react-native';
import { useNavigation, useRoute, useTheme, RouteProp } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { RootStackParamList } from '../../App';
import { Category } from '../models/Task';

type TaskCreationRouteProp = RouteProp<RootStackParamList, 'TaskCreation'>;

const PREDEFINED_CATEGORIES: Category[] = ['Other', 'Work', 'Personal', 'Shopping'];

export default function TaskCreationScreen() {
  const navigation = useNavigation();
  const route = useRoute<TaskCreationRouteProp>();
  const { colors } = useTheme();
  const { 
    onSave, 
    initialTitle = '', 
    initialDescription = '', 
    initialDueDate, 
    initialCategory = 'Other' 
  } = route.params;

  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [dueDate, setDueDate] = useState(initialDueDate ? new Date(initialDueDate) : new Date());
  const [category, setCategory] = useState<string>(initialCategory);
  
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }
    onSave(title, description, dueDate, category);
    navigation.goBack();
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      const newDate = new Date(selectedDate);
      newDate.setHours(dueDate.getHours());
      newDate.setMinutes(dueDate.getMinutes());
      setDueDate(newDate);
    }
  };

  const onTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedTime) {
      const newDate = new Date(dueDate);
      newDate.setHours(selectedTime.getHours());
      newDate.setMinutes(selectedTime.getMinutes());
      setDueDate(newDate);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.form}>
        <Text style={[styles.label, { color: colors.text }]}>Title</Text>
        <TextInput
          style={[styles.input, { color: colors.text, borderColor: colors.border }]}
          placeholder="Enter task title"
          placeholderTextColor="grey"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={[styles.label, { color: colors.text }]}>Description (Optional)</Text>
        <TextInput
          style={[styles.input, styles.textArea, { color: colors.text, borderColor: colors.border }]}
          placeholder="Enter task description"
          placeholderTextColor="grey"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
        />

        <Text style={[styles.label, { color: colors.text }]}>Category</Text>
        <View style={styles.categoryContainer}>
          {PREDEFINED_CATEGORIES.map(cat => (
            <TouchableOpacity 
              key={cat}
              style={[
                styles.categoryChip, 
                category === cat && styles.selectedChip,
                { borderColor: colors.border }
              ]}
              onPress={() => setCategory(cat)}
            >
              <Text style={{ color: category === cat ? 'white' : colors.text }}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: colors.text }]}>Due Date & Time</Text>
        <View style={styles.dateTimeContainer}>
          <TouchableOpacity 
            style={[styles.dateTimeButton, { borderColor: colors.border }]} 
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={{ color: colors.text }}>{format(dueDate, 'MM/dd/yyyy')}</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.dateTimeButton, { borderColor: colors.border }]} 
            onPress={() => setShowTimePicker(true)}
          >
            <Text style={{ color: colors.text }}>{format(dueDate, 'hh:mm a')}</Text>
          </TouchableOpacity>
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={dueDate}
            mode="date"
            display="default"
            onChange={onDateChange}
          />
        )}
        {showTimePicker && (
          <DateTimePicker
            value={dueDate}
            mode="time"
            is24Hour={false}
            display="default"
            onChange={onTimeChange}
          />
        )}

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Save Task</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  form: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  selectedChip: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  dateTimeContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  dateTimeButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 32,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
