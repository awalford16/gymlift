
export interface Exercise {
  id: string;
  name: string;
  category: string;
  muscleGroups: string[];
  isCustom: boolean;
}

export interface WorkoutSet {
  id: string;
  weight: number;
  reps: number;
  completed: boolean;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  exercise: Exercise;
  sets: WorkoutSet[];
  restTimeSeconds: number;
}

export interface WorkoutRoutine {
  id: string;
  name: string;
  exercises: WorkoutExercise[];
  createdAt: Date;
}

export interface CompletedWorkout {
  id: string;
  routineId: string;
  routineName: string;
  exercises: WorkoutExercise[];
  totalWeight: number;
  duration: number;
  completedAt: Date;
}

export interface ExerciseHistory {
  exerciseId: string;
  date: Date;
  sets: { weight: number; reps: number }[];
}
