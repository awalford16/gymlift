
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  Dimensions 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LineChart } from 'react-native-chart-kit';
import { CompletedWorkout, ExerciseHistory, Exercise } from '@/types/workout';
import { StorageUtils } from '@/utils/storage';
import { PREDEFINED_EXERCISES } from '@/data/predefinedExercises';

const screenWidth = Dimensions.get('window').width;

export default function ProgressScreen() {
  const [completedWorkouts, setCompletedWorkouts] = useState<CompletedWorkout[]>([]);
  const [exerciseHistory, setExerciseHistory] = useState<ExerciseHistory[]>([]);
  const [selectedExercise, setSelectedExercise] = useState<string>('');
  const [allExercises, setAllExercises] = useState<Exercise[]>([]);
  const router = useRouter();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [workouts, history, customExercises] = await Promise.all([
      StorageUtils.getCompletedWorkouts(),
      StorageUtils.getExerciseHistory(),
      StorageUtils.getCustomExercises()
    ]);

    setCompletedWorkouts(workouts.sort((a, b) => 
      new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    ));
    setExerciseHistory(history);
    
    const exercises = [...PREDEFINED_EXERCISES, ...customExercises];
    setAllExercises(exercises);
    
    // Set default selected exercise to the most frequently used one
    if (history.length > 0) {
      const exerciseCounts = history.reduce((acc, h) => {
        acc[h.exerciseId] = (acc[h.exerciseId] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      const mostUsed = Object.entries(exerciseCounts)
        .sort(([,a], [,b]) => b - a)[0];
      
      if (mostUsed) {
        setSelectedExercise(mostUsed[0]);
      }
    }
  };

  const getExerciseProgressData = () => {
    if (!selectedExercise) return null;

    const exerciseData = exerciseHistory
      .filter(h => h.exerciseId === selectedExercise)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-10); // Last 10 workouts

    if (exerciseData.length < 2) return null;

    const labels = exerciseData.map(d => {
      const date = new Date(d.date);
      return `${date.getMonth() + 1}/${date.getDate()}`;
    });

    const maxWeights = exerciseData.map(d => 
      Math.max(...d.sets.map(s => s.weight))
    );

    const totalVolumes = exerciseData.map(d =>
      d.sets.reduce((sum, s) => sum + (s.weight * s.reps), 0)
    );

    return {
      labels,
      datasets: [
        {
          data: maxWeights,
          color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
          strokeWidth: 2,
        }
      ]
    };
  };

  const getTotalVolumeData = () => {
    if (completedWorkouts.length < 2) return null;

    const last10Workouts = completedWorkouts.slice(0, 10).reverse();
    
    const labels = last10Workouts.map(w => {
      const date = new Date(w.completedAt);
      return `${date.getMonth() + 1}/${date.getDate()}`;
    });

    const volumes = last10Workouts.map(w => w.totalWeight);

    return {
      labels,
      datasets: [
        {
          data: volumes,
          color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
          strokeWidth: 2,
        }
      ]
    };
  };

  const getWeeklyStats = () => {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const thisWeekWorkouts = completedWorkouts.filter(w => 
      new Date(w.completedAt) >= oneWeekAgo
    );

    const totalWorkouts = thisWeekWorkouts.length;
    const totalWeight = thisWeekWorkouts.reduce((sum, w) => sum + w.totalWeight, 0);
    const totalTime = thisWeekWorkouts.reduce((sum, w) => sum + w.duration, 0);

    return { totalWorkouts, totalWeight, totalTime };
  };

  const selectedExerciseName = allExercises.find(e => e.id === selectedExercise)?.name || '';
  const progressData = getExerciseProgressData();
  const volumeData = getTotalVolumeData();
  const weeklyStats = getWeeklyStats();

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 1,
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#ffa726'
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/(tabs)')}>
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Progress</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Weekly Stats */}
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>This Week</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{weeklyStats.totalWorkouts}</Text>
              <Text style={styles.statLabel}>Workouts</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{weeklyStats.totalWeight.toFixed(0)}</Text>
              <Text style={styles.statLabel}>Total lbs</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{weeklyStats.totalTime}</Text>
              <Text style={styles.statLabel}>Minutes</Text>
            </View>
          </View>
        </View>

        {/* Total Volume Chart */}
        {volumeData && (
          <View style={styles.chartContainer}>
            <Text style={styles.sectionTitle}>Total Volume Trend</Text>
            <LineChart
              data={volumeData}
              width={screenWidth - 32}
              height={220}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
            />
          </View>
        )}

        {/* Exercise Selection */}
        <View style={styles.exerciseSelection}>
          <Text style={styles.sectionTitle}>Exercise Progress</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.exerciseButtons}>
              {allExercises
                .filter(ex => exerciseHistory.some(h => h.exerciseId === ex.id))
                .map(exercise => (
                  <TouchableOpacity
                    key={exercise.id}
                    style={[
                      styles.exerciseButton,
                      selectedExercise === exercise.id && styles.selectedExerciseButton
                    ]}
                    onPress={() => setSelectedExercise(exercise.id)}
                  >
                    <Text style={[
                      styles.exerciseButtonText,
                      selectedExercise === exercise.id && styles.selectedExerciseButtonText
                    ]}>
                      {exercise.name}
                    </Text>
                  </TouchableOpacity>
                ))}
            </View>
          </ScrollView>
        </View>

        {/* Exercise Progress Chart */}
        {progressData && selectedExercise && (
          <View style={styles.chartContainer}>
            <Text style={styles.sectionTitle}>{selectedExerciseName} - Max Weight</Text>
            <LineChart
              data={progressData}
              width={screenWidth - 32}
              height={220}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
            />
          </View>
        )}

        {/* Recent Workouts */}
        <View style={styles.recentWorkouts}>
          <Text style={styles.sectionTitle}>Recent Workouts</Text>
          {completedWorkouts.slice(0, 5).map(workout => (
            <View key={workout.id} style={styles.workoutCard}>
              <View style={styles.workoutHeader}>
                <Text style={styles.workoutName}>{workout.routineName}</Text>
                <Text style={styles.workoutDate}>
                  {new Date(workout.completedAt).toLocaleDateString()}
                </Text>
              </View>
              <View style={styles.workoutStats}>
                <Text style={styles.workoutStat}>
                  {workout.totalWeight.toFixed(0)} lbs total
                </Text>
                <Text style={styles.workoutStat}>
                  {workout.duration} min
                </Text>
                <Text style={styles.workoutStat}>
                  {workout.exercises.length} exercises
                </Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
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
  content: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  statsContainer: {
    marginBottom: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  chartContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  exerciseSelection: {
    marginBottom: 24,
  },
  exerciseButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  exerciseButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'white',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e1e1e1',
  },
  selectedExerciseButton: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  exerciseButtonText: {
    fontSize: 14,
    color: '#333',
  },
  selectedExerciseButtonText: {
    color: 'white',
  },
  recentWorkouts: {
    marginBottom: 24,
  },
  workoutCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  workoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  workoutName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  workoutDate: {
    fontSize: 14,
    color: '#666',
  },
  workoutStats: {
    flexDirection: 'row',
    gap: 16,
  },
  workoutStat: {
    fontSize: 12,
    color: '#666',
  },
});
