
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  Modal,
  Alert 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Exercise, WorkoutRoutine, WorkoutExercise, WorkoutSet } from '@/types/workout';
import { PREDEFINED_EXERCISES } from '@/data/predefinedExercises';
import { StorageUtils } from '@/utils/storage';

export default function CreateRoutineScreen() {
  const [routineName, setRoutineName] = useState('');
  const [selectedExercises, setSelectedExercises] = useState<WorkoutExercise[]>([]);
  const [showExerciseModal, setShowExerciseModal] = useState(false);
  const [showAddCustomModal, setShowAddCustomModal] = useState(false);
  const [customExerciseName, setCustomExerciseName] = useState('');
  const [customExerciseCategory, setCustomExerciseCategory] = useState('');
  const [allExercises, setAllExercises] = useState<Exercise[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  useEffect(() => {
    loadAllExercises();
  }, []);

  const loadAllExercises = async () => {
    const customExercises = await StorageUtils.getCustomExercises();
    setAllExercises([...PREDEFINED_EXERCISES, ...customExercises]);
  };

  const filteredExercises = allExercises.filter(exercise => 
    exercise.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    exercise.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const addExerciseToRoutine = (exercise: Exercise) => {
    const workoutExercise: WorkoutExercise = {
      id: `${exercise.id}-${Date.now()}`,
      exerciseId: exercise.id,
      exercise,
      sets: [
        { id: '1', weight: 0, reps: 0, completed: false },
        { id: '2', weight: 0, reps: 0, completed: false },
        { id: '3', weight: 0, reps: 0, completed: false },
      ],
      restTimeSeconds: 90,
    };
    setSelectedExercises([...selectedExercises, workoutExercise]);
    setShowExerciseModal(false);
    setSearchQuery('');
  };

  const closeExerciseModal = () => {
    setShowExerciseModal(false);
    setSearchQuery('');
  };

  const removeExercise = (id: string) => {
    setSelectedExercises(selectedExercises.filter(ex => ex.id !== id));
  };

  const updateExerciseSets = (exerciseId: string, setCount: number) => {
    setSelectedExercises(prev => prev.map(ex => {
      if (ex.id === exerciseId) {
        const newSets: WorkoutSet[] = [];
        for (let i = 0; i < setCount; i++) {
          newSets.push({
            id: (i + 1).toString(),
            weight: ex.sets[i]?.weight || 0,
            reps: ex.sets[i]?.reps || 0,
            completed: false,
          });
        }
        return { ...ex, sets: newSets };
      }
      return ex;
    }));
  };

  const updateRestTime = (exerciseId: string, restTime: number) => {
    setSelectedExercises(prev => prev.map(ex => {
      if (ex.id === exerciseId) {
        return { ...ex, restTimeSeconds: restTime };
      }
      return ex;
    }));
  };

  const addCustomExercise = async () => {
    if (!customExerciseName.trim() || !customExerciseCategory.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const newExercise: Exercise = {
      id: `custom-${Date.now()}`,
      name: customExerciseName.trim(),
      category: customExerciseCategory.trim(),
      muscleGroups: [customExerciseCategory.trim()],
      isCustom: true,
    };

    await StorageUtils.saveCustomExercise(newExercise);
    await loadAllExercises();
    setCustomExerciseName('');
    setCustomExerciseCategory('');
    setShowAddCustomModal(false);
  };

  const saveRoutine = async () => {
    if (!routineName.trim()) {
      Alert.alert('Error', 'Please enter a routine name');
      return;
    }

    if (selectedExercises.length === 0) {
      Alert.alert('Error', 'Please add at least one exercise');
      return;
    }

    const routine: WorkoutRoutine = {
      id: `routine-${Date.now()}`,
      name: routineName.trim(),
      exercises: selectedExercises,
      createdAt: new Date(),
    };

    await StorageUtils.saveRoutine(routine);
    router.back();
  };

  const renderExerciseItem = ({ item }: { item: Exercise }) => (
    <TouchableOpacity 
      style={styles.exerciseItem} 
      onPress={() => addExerciseToRoutine(item)}
    >
      <View>
        <Text style={styles.exerciseItemName}>{item.name}</Text>
        <Text style={styles.exerciseItemCategory}>{item.category}</Text>
      </View>
      <Ionicons name="add-circle" size={24} color="#007AFF" />
    </TouchableOpacity>
  );

  const renderSelectedExercise = ({ item }: { item: WorkoutExercise }) => (
    <View style={styles.selectedExerciseCard}>
      <View style={styles.selectedExerciseHeader}>
        <Text style={styles.selectedExerciseName}>{item.exercise.name}</Text>
        <TouchableOpacity onPress={() => removeExercise(item.id)}>
          <Ionicons name="close-circle" size={24} color="#FF3B30" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.exerciseSettings}>
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>Sets:</Text>
          <View style={styles.setButtons}>
            {[1, 2, 3, 4, 5].map(num => (
              <TouchableOpacity
                key={num}
                style={[
                  styles.setButton,
                  item.sets.length === num && styles.setButtonActive
                ]}
                onPress={() => updateExerciseSets(item.id, num)}
              >
                <Text style={[
                  styles.setButtonText,
                  item.sets.length === num && styles.setButtonTextActive
                ]}>{num}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>Rest (sec):</Text>
          <View style={styles.restButtons}>
            {[60, 90, 120, 180].map(time => (
              <TouchableOpacity
                key={time}
                style={[
                  styles.restButton,
                  item.restTimeSeconds === time && styles.restButtonActive
                ]}
                onPress={() => updateRestTime(item.id, time)}
              >
                <Text style={[
                  styles.restButtonText,
                  item.restTimeSeconds === time && styles.restButtonTextActive
                ]}>{time}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Create Routine</Text>
        <TouchableOpacity onPress={saveRoutine}>
          <Text style={styles.saveButton}>Save</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <TextInput
          style={styles.routineNameInput}
          placeholder="Routine Name"
          value={routineName}
          onChangeText={setRoutineName}
        />

        <View style={styles.exercisesSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Exercises</Text>
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => setShowExerciseModal(true)}
            >
              <Ionicons name="add" size={20} color="white" />
              <Text style={styles.addButtonText}>Add Exercise</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={selectedExercises}
            renderItem={renderSelectedExercise}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </View>

      {/* Exercise Selection Modal */}
      <Modal visible={showExerciseModal} animationType="slide">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={closeExerciseModal}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Select Exercise</Text>
            <TouchableOpacity onPress={() => setShowAddCustomModal(true)}>
              <Text style={styles.addCustomButton}>Add Custom</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search exercises..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={20} color="#666" />
              </TouchableOpacity>
            )}
          </View>
          
          <FlatList
            data={filteredExercises}
            renderItem={renderExerciseItem}
            keyExtractor={(item) => item.id}
            style={styles.exerciseList}
          />
        </SafeAreaView>
      </Modal>

      {/* Add Custom Exercise Modal */}
      <Modal visible={showAddCustomModal} animationType="slide" transparent>
        <View style={styles.customModalOverlay}>
          <View style={styles.customModalContent}>
            <Text style={styles.customModalTitle}>Add Custom Exercise</Text>
            
            <TextInput
              style={styles.customInput}
              placeholder="Exercise Name"
              value={customExerciseName}
              onChangeText={setCustomExerciseName}
            />
            
            <TextInput
              style={styles.customInput}
              placeholder="Category"
              value={customExerciseCategory}
              onChangeText={setCustomExerciseCategory}
            />
            
            <View style={styles.customModalButtons}>
              <TouchableOpacity 
                style={styles.customCancelButton}
                onPress={() => setShowAddCustomModal(false)}
              >
                <Text style={styles.customCancelText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.customSaveButton}
                onPress={addCustomExercise}
              >
                <Text style={styles.customSaveText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e1e1e1',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  routineNameInput: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e1e1e1',
  },
  exercisesSection: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: 'white',
    fontWeight: '500',
    marginLeft: 4,
  },
  selectedExerciseCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e1e1e1',
  },
  selectedExerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  selectedExerciseName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  exerciseSettings: {
    gap: 12,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  setButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  setButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  setButtonActive: {
    backgroundColor: '#007AFF',
  },
  setButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  setButtonTextActive: {
    color: 'white',
  },
  restButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  restButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  restButtonActive: {
    backgroundColor: '#007AFF',
  },
  restButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
  },
  restButtonTextActive: {
    color: 'white',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e1e1e1',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  cancelButton: {
    fontSize: 16,
    color: '#007AFF',
  },
  addCustomButton: {
    fontSize: 16,
    color: '#007AFF',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginVertical: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    gap: 8,
  },
  searchIcon: {
    marginLeft: 4,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  exerciseList: {
    flex: 1,
  },
  exerciseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  exerciseItemName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  exerciseItemCategory: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  customModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  customModalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    width: '80%',
  },
  customModalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 16,
  },
  customInput: {
    borderWidth: 1,
    borderColor: '#e1e1e1',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  customModalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  customCancelButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    alignItems: 'center',
  },
  customSaveButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    alignItems: 'center',
  },
  customCancelText: {
    fontSize: 16,
    color: '#666',
  },
  customSaveText: {
    fontSize: 16,
    color: 'white',
    fontWeight: '500',
  },
});
