
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { WorkoutRoutine } from '@/types/workout';
import { StorageUtils } from '@/utils/storage';

export default function HomeScreen() {
  const [routines, setRoutines] = useState<WorkoutRoutine[]>([]);
  const router = useRouter();

  useEffect(() => {
    loadRoutines();
  }, []);

  const loadRoutines = async () => {
    const savedRoutines = await StorageUtils.getRoutines();
    setRoutines(savedRoutines);
  };

  const startWorkout = (routine: WorkoutRoutine) => {
    router.push({
      pathname: '/workout',
      params: { routineId: routine.id }
    });
  };

  const createNewRoutine = () => {
    router.push('/create-routine');
  };

  const renderRoutineItem = ({ item }: { item: WorkoutRoutine }) => (
    <TouchableOpacity style={styles.routineCard} onPress={() => startWorkout(item)}>
      <View style={styles.routineHeader}>
        <Text style={styles.routineName}>{item.name}</Text>
        <Ionicons name="play-circle" size={24} color="#007AFF" />
      </View>
      <Text style={styles.exerciseCount}>
        {item.exercises.length} exercise{item.exercises.length !== 1 ? 's' : ''}
      </Text>
      <View style={styles.exercisePreview}>
        {item.exercises.slice(0, 3).map((exercise, index) => (
          <Text key={index} style={styles.exerciseName}>
            • {exercise.exercise.name}
          </Text>
        ))}
        {item.exercises.length > 3 && (
          <Text style={styles.moreExercises}>
            +{item.exercises.length - 3} more
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Gym Tracker</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity onPress={createNewRoutine} style={styles.headerButton}>
            <Ionicons name="add-circle" size={24} color="#007AFF" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/progress')}>
            <Ionicons name="stats-chart" size={24} color="#007AFF" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.content}>
        {routines.length > 0 ? (
          <FlatList
            data={routines}
            renderItem={renderRoutineItem}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.routinesList}
          />
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="fitness" size={64} color="#ccc" />
            <Text style={styles.emptyTitle}>No Routines Yet</Text>
            <Text style={styles.emptySubtitle}>
              Create your first workout routine to get started
            </Text>
          </View>
        )}
      </View>

      <TouchableOpacity style={styles.fab} onPress={createNewRoutine}>
        <Ionicons name="add" size={24} color="white" />
      </TouchableOpacity>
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
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  headerButton: {
    padding: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  routinesList: {
    paddingBottom: 80,
  },
  routineCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  routineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  routineName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  exerciseCount: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  exercisePreview: {
    marginTop: 4,
  },
  exerciseName: {
    fontSize: 14,
    color: '#555',
    marginBottom: 2,
  },
  moreExercises: {
    fontSize: 14,
    color: '#007AFF',
    fontStyle: 'italic',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 32,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});
