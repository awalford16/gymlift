
import { Exercise } from '../types/workout';

export const PREDEFINED_EXERCISES: Exercise[] = [
  // Chest
  {
    id: 'bench-press',
    name: 'Bench Press',
    category: 'Chest',
    muscleGroups: ['Chest', 'Triceps', 'Shoulders'],
    isCustom: false,
  },
  {
    id: 'incline-bench-press',
    name: 'Incline Bench Press',
    category: 'Chest',
    muscleGroups: ['Upper Chest', 'Triceps', 'Shoulders'],
    isCustom: false,
  },
  {
    id: 'dumbbell-press',
    name: 'Dumbbell Press',
    category: 'Chest',
    muscleGroups: ['Chest', 'Triceps', 'Shoulders'],
    isCustom: false,
  },
  {
    id: 'push-ups',
    name: 'Push-ups',
    category: 'Chest',
    muscleGroups: ['Chest', 'Triceps', 'Core'],
    isCustom: false,
  },
  
  // Back
  {
    id: 'deadlift',
    name: 'Deadlift',
    category: 'Back',
    muscleGroups: ['Back', 'Glutes', 'Hamstrings', 'Core'],
    isCustom: false,
  },
  {
    id: 'pull-ups',
    name: 'Pull-ups',
    category: 'Back',
    muscleGroups: ['Lats', 'Biceps', 'Rhomboids'],
    isCustom: false,
  },
  {
    id: 'barbell-rows',
    name: 'Barbell Rows',
    category: 'Back',
    muscleGroups: ['Lats', 'Rhomboids', 'Biceps'],
    isCustom: false,
  },
  {
    id: 'lat-pulldown',
    name: 'Lat Pulldown',
    category: 'Back',
    muscleGroups: ['Lats', 'Biceps', 'Rhomboids'],
    isCustom: false,
  },
  
  // Legs
  {
    id: 'squat',
    name: 'Squat',
    category: 'Legs',
    muscleGroups: ['Quadriceps', 'Glutes', 'Hamstrings', 'Core'],
    isCustom: false,
  },
  {
    id: 'leg-press',
    name: 'Leg Press',
    category: 'Legs',
    muscleGroups: ['Quadriceps', 'Glutes', 'Hamstrings'],
    isCustom: false,
  },
  {
    id: 'lunges',
    name: 'Lunges',
    category: 'Legs',
    muscleGroups: ['Quadriceps', 'Glutes', 'Hamstrings'],
    isCustom: false,
  },
  {
    id: 'leg-curls',
    name: 'Leg Curls',
    category: 'Legs',
    muscleGroups: ['Hamstrings'],
    isCustom: false,
  },
  
  // Shoulders
  {
    id: 'overhead-press',
    name: 'Overhead Press',
    category: 'Shoulders',
    muscleGroups: ['Shoulders', 'Triceps', 'Core'],
    isCustom: false,
  },
  {
    id: 'lateral-raises',
    name: 'Lateral Raises',
    category: 'Shoulders',
    muscleGroups: ['Side Delts'],
    isCustom: false,
  },
  {
    id: 'rear-delt-flyes',
    name: 'Rear Delt Flyes',
    category: 'Shoulders',
    muscleGroups: ['Rear Delts'],
    isCustom: false,
  },
  
  // Arms
  {
    id: 'bicep-curls',
    name: 'Bicep Curls',
    category: 'Arms',
    muscleGroups: ['Biceps'],
    isCustom: false,
  },
  {
    id: 'tricep-dips',
    name: 'Tricep Dips',
    category: 'Arms',
    muscleGroups: ['Triceps'],
    isCustom: false,
  },
  {
    id: 'hammer-curls',
    name: 'Hammer Curls',
    category: 'Arms',
    muscleGroups: ['Biceps', 'Forearms'],
    isCustom: false,
  },
];
