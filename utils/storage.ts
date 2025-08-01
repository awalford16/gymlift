
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Exercise, WorkoutRoutine, CompletedWorkout, ExerciseHistory } from '../types/workout';

const KEYS = {
  CUSTOM_EXERCISES: 'custom_exercises',
  ROUTINES: 'workout_routines',
  COMPLETED_WORKOUTS: 'completed_workouts',
  EXERCISE_HISTORY: 'exercise_history',
};

export const StorageUtils = {
  // Custom Exercises
  async getCustomExercises(): Promise<Exercise[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.CUSTOM_EXERCISES);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading custom exercises:', error);
      return [];
    }
  },

  async saveCustomExercise(exercise: Exercise): Promise<void> {
    try {
      const exercises = await this.getCustomExercises();
      exercises.push(exercise);
      await AsyncStorage.setItem(KEYS.CUSTOM_EXERCISES, JSON.stringify(exercises));
    } catch (error) {
      console.error('Error saving custom exercise:', error);
    }
  },

  // Routines
  async getRoutines(): Promise<WorkoutRoutine[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.ROUTINES);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading routines:', error);
      return [];
    }
  },

  async saveRoutine(routine: WorkoutRoutine): Promise<void> {
    try {
      const routines = await this.getRoutines();
      const existingIndex = routines.findIndex(r => r.id === routine.id);
      if (existingIndex >= 0) {
        routines[existingIndex] = routine;
      } else {
        routines.push(routine);
      }
      await AsyncStorage.setItem(KEYS.ROUTINES, JSON.stringify(routines));
    } catch (error) {
      console.error('Error saving routine:', error);
    }
  },

  // Completed Workouts
  async getCompletedWorkouts(): Promise<CompletedWorkout[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.COMPLETED_WORKOUTS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading completed workouts:', error);
      return [];
    }
  },

  async saveCompletedWorkout(workout: CompletedWorkout): Promise<void> {
    try {
      const workouts = await this.getCompletedWorkouts();
      workouts.push(workout);
      await AsyncStorage.setItem(KEYS.COMPLETED_WORKOUTS, JSON.stringify(workouts));
      console.log('Workout saved successfully:', workout.routineName);
    } catch (error) {
      console.error('Error saving completed workout:', error);
    }
  },

  // Exercise History
  async getExerciseHistory(): Promise<ExerciseHistory[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.EXERCISE_HISTORY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading exercise history:', error);
      return [];
    }
  },

  async saveExerciseHistory(history: ExerciseHistory): Promise<void> {
    try {
      const allHistory = await this.getExerciseHistory();
      allHistory.push(history);
      await AsyncStorage.setItem(KEYS.EXERCISE_HISTORY, JSON.stringify(allHistory));
      console.log('Exercise history saved for:', history.exerciseId);
    } catch (error) {
      console.error('Error saving exercise history:', error);
    }
  },

  async getLastWeightsForExercise(exerciseId: string): Promise<{ weight: number; reps: number }[]> {
    try {
      const history = await this.getExerciseHistory();
      const exerciseHistory = history
        .filter(h => h.exerciseId === exerciseId)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      return exerciseHistory.length > 0 ? exerciseHistory[0].sets : [];
    } catch (error) {
      console.error('Error getting last weights:', error);
      return [];
    }
  },
};
