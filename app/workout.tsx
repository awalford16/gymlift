
import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  TextInput, 
  Alert,
  ScrollView 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { WorkoutRoutine, WorkoutExercise, WorkoutSet, CompletedWorkout, ExerciseHistory } from '@/types/workout';
import { StorageUtils } from '@/utils/storage';

export default function WorkoutScreen() {
  const { routineId } = useLocalSearchParams();
  const [routine, setRoutine] = useState<WorkoutRoutine | null>(null);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentSetIndex, setCurrentSetIndex] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [restTimeLeft, setRestTimeLeft] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [exercises, setExercises] = useState<WorkoutExercise[]>([]);
  const restTimer = useRef<NodeJS.Timeout | null>(null);
  const router = useRouter();

  useEffect(() => {
    loadRoutine();
  }, [routineId]);

  useEffect(() => {
    if (isResting && restTimeLeft > 0) {
      restTimer.current = setTimeout(() => {
        setRestTimeLeft(restTimeLeft - 1);
      }, 1000);
    } else if (restTimeLeft === 0 && isResting) {
      setIsResting(false);
      // Vibrate or play sound notification here if needed
    }

    return () => {
      if (restTimer.current) {
        clearTimeout(restTimer.current);
      }
    };
  }, [isResting, restTimeLeft]);

  const loadRoutine = async () => {
    const routines = await StorageUtils.getRoutines();
    const foundRoutine = routines.find(r => r.id === routineId);
    
    if (foundRoutine) {
      setRoutine(foundRoutine);
      // Pre-fill weights from last workout
      const exercisesWithWeights = await Promise.all(
        foundRoutine.exercises.map(async (exercise) => {
          const lastWeights = await StorageUtils.getLastWeightsForExercise(exercise.exerciseId);
          const updatedSets = exercise.sets.map((set, index) => ({
            ...set,
            weight: lastWeights[index]?.weight || 0,
            reps: lastWeights[index]?.reps || 0,
          }));
          return { ...exercise, sets: updatedSets };
        })
      );
      setExercises(exercisesWithWeights);
    }
  };

  const updateSetValue = (exerciseIndex: number, setIndex: number, field: 'weight' | 'reps', value: string) => {
    const numValue = parseFloat(value) || 0;
    setExercises(prev => prev.map((exercise, exIndex) => {
      if (exIndex === exerciseIndex) {
        const updatedSets = exercise.sets.map((set, sIndex) => {
          if (sIndex === setIndex) {
            return { ...set, [field]: numValue };
          }
          return set;
        });
        return { ...exercise, sets: updatedSets };
      }
      return exercise;
    }));
  };

  const completeSet = (exerciseIndex: number, setIndex: number) => {
    setExercises(prev => prev.map((exercise, exIndex) => {
      if (exIndex === exerciseIndex) {
        const updatedSets = exercise.sets.map((set, sIndex) => {
          if (sIndex === setIndex) {
            return { ...set, completed: true };
          }
          return set;
        });
        return { ...exercise, sets: updatedSets };
      }
      return exercise;
    }));

    // Start rest timer if not the last set
    const currentExercise = exercises[exerciseIndex];
    if (setIndex < currentExercise.sets.length - 1) {
      setIsResting(true);
      setRestTimeLeft(currentExercise.restTimeSeconds);
      setCurrentSetIndex(setIndex + 1);
    } else if (exerciseIndex < exercises.length - 1) {
      // Move to next exercise
      setCurrentExerciseIndex(exerciseIndex + 1);
      setCurrentSetIndex(0);
    }
  };

  const skipRest = () => {
    setIsResting(false);
    setRestTimeLeft(0);
  };

  const calculateTotalWeight = () => {
    return exercises.reduce((total, exercise) => {
      return total + exercise.sets.reduce((exerciseTotal, set) => {
        return set.completed ? exerciseTotal + (set.weight * set.reps) : exerciseTotal;
      }, 0);
    }, 0);
  };

  const finishWorkout = async () => {
    if (!routine) return;

    const completedSets = exercises.flatMap(ex => ex.sets.filter(set => set.completed));
    if (completedSets.length === 0) {
      Alert.alert('No Sets Completed', 'Please complete at least one set before finishing.');
      return;
    }

    const totalWeight = calculateTotalWeight();
    const duration = Math.floor((Date.now() - startTime) / 1000 / 60); // in minutes

    const completedWorkout: CompletedWorkout = {
      id: `workout-${Date.now()}`,
      routineId: routine.id,
      routineName: routine.name,
      exercises,
      totalWeight,
      duration,
      completedAt: new Date(),
    };

    await StorageUtils.saveCompletedWorkout(completedWorkout);

    // Save exercise history
    for (const exercise of exercises) {
      const completedSetsForExercise = exercise.sets.filter(set => set.completed);
      if (completedSetsForExercise.length > 0) {
        const history: ExerciseHistory = {
          exerciseId: exercise.exerciseId,
          date: new Date(),
          sets: completedSetsForExercise.map(set => ({
            weight: set.weight,
            reps: set.reps,
          })),
        };
        await StorageUtils.saveExerciseHistory(history);
      }
    }

    // Show completion summary
    Alert.alert(
      'Workout Complete!',
      `Total weight lifted: ${totalWeight.toFixed(1)} kg\nDuration: ${duration} minutes`,
      [{ text: 'OK', onPress: () => router.back() }]
    );
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!routine || exercises.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Loading...</Text>
      </SafeAreaView>
    );
  }

  const currentExercise = exercises[currentExerciseIndex];

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.navigationHeader}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color="#FF6B35" />
        </TouchableOpacity>
        <Text style={styles.title}>{routine.name}</Text>
        <TouchableOpacity onPress={finishWorkout} style={styles.finishButton}>
          <Text style={styles.finishButtonText}>Finish</Text>
        </TouchableOpacity>
      </View>

      {isResting && (
        <View style={styles.restTimer}>
          <Text style={styles.restText}>Rest Time</Text>
          <Text style={styles.restTimeText}>{formatTime(restTimeLeft)}</Text>
          <TouchableOpacity style={styles.skipButton} onPress={skipRest}>
            <Text style={styles.skipButtonText}>Skip Rest</Text>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView style={styles.content}>
        <View style={styles.progressBar}>
          <View style={styles.progressBarFill} style={{
            width: `${((currentExerciseIndex + 1) / exercises.length) * 100}%`
          }} />
        </View>
        
        <Text style={styles.progressText}>
          Exercise {currentExerciseIndex + 1} of {exercises.length}
        </Text>

        <View style={styles.exerciseCard}>
          <Text style={styles.exerciseName}>{currentExercise.exercise.name}</Text>
          <Text style={styles.exerciseCategory}>{currentExercise.exercise.category}</Text>
          
          <View style={styles.setsContainer}>
            {currentExercise.sets.map((set, index) => (
              <View 
                key={set.id} 
                style={[
                  styles.setRow,
                  index === currentSetIndex && !isResting && styles.activeSetRow,
                  set.completed && styles.completedSetRow
                ]}
              >
                <Text style={styles.setNumber}>Set {index + 1}</Text>
                
                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.input}
                    placeholder="Weight"
                    value={set.weight > 0 ? set.weight.toString() : ''}
                    onChangeText={(value) => updateSetValue(currentExerciseIndex, index, 'weight', value)}
                    keyboardType="numeric"
                    editable={!set.completed}
                  />
                  <Text style={styles.inputLabel}>kg</Text>
                </View>
                
                <Text style={styles.multiply}>×</Text>
                
                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.input}
                    placeholder="Reps"
                    value={set.reps > 0 ? set.reps.toString() : ''}
                    onChangeText={(value) => updateSetValue(currentExerciseIndex, index, 'reps', value)}
                    keyboardType="numeric"
                    editable={!set.completed}
                  />
                  <Text style={styles.inputLabel}>reps</Text>
                </View>
                
                <TouchableOpacity
                  style={[
                    styles.completeButton,
                    set.completed && styles.completedButton
                  ]}
                  onPress={() => completeSet(currentExerciseIndex, index)}
                  disabled={set.completed || (set.weight === 0 || set.reps === 0)}
                >
                  <Ionicons 
                    name={set.completed ? "checkmark" : "checkmark-outline"} 
                    size={20} 
                    color={set.completed ? "white" : "#007AFF"} 
                  />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>Workout Stats</Text>
          <View style={styles.statsRow}>
            <Text style={styles.statLabel}>Total Weight:</Text>
            <Text style={styles.statValue}>{calculateTotalWeight().toFixed(1)} kg</Text>
          </View>
          <View style={styles.statsRow}>
            <Text style={styles.statLabel}>Duration:</Text>
            <Text style={styles.statValue}>
              {Math.floor((Date.now() - startTime) / 1000 / 60)} min
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  navigationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#000000',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  finishButton: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  finishButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  restTimer: {
    backgroundColor: '#FF6B35',
    padding: 20,
    alignItems: 'center',
  },
  restText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  restTimeText: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
    marginVertical: 8,
  },
  skipButton: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  skipButtonText: {
    color: 'white',
    fontWeight: '500',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#333',
    borderRadius: 2,
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#FF6B35',
    borderRadius: 2,
  },
  progressText: {
    textAlign: 'center',
    color: '#CCCCCC',
    marginBottom: 20,
  },
  exerciseCard: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  exerciseName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  exerciseCategory: {
    fontSize: 14,
    color: '#CCCCCC',
    marginBottom: 16,
  },
  setsContainer: {
    gap: 12,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    gap: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  activeSetRow: {
    backgroundColor: '#2a1a0a',
    borderWidth: 2,
    borderColor: '#FF6B35',
  },
  completedSetRow: {
    backgroundColor: '#1a2a1a',
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  setNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    minWidth: 40,
  },
  inputContainer: {
    alignItems: 'center',
    flex: 1,
  },
  input: {
    borderWidth: 1,
    borderColor: '#555',
    borderRadius: 6,
    padding: 8,
    textAlign: 'center',
    backgroundColor: '#333',
    fontSize: 16,
    minWidth: 60,
    color: '#FFFFFF',
  },
  inputLabel: {
    fontSize: 12,
    color: '#CCCCCC',
    marginTop: 2,
  },
  multiply: {
    fontSize: 16,
    color: '#CCCCCC',
    fontWeight: '500',
  },
  completeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2a2a2a',
  },
  completedButton: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  statsCard: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#333',
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 16,
    color: '#CCCCCC',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF6B35',
  },
});
