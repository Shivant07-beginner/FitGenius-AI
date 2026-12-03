import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';

import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAuth } from '@/hooks/useAuth';
import { fitnessService, FitnessDashboard } from '@/services/fitness.service';

const EMPTY_DASHBOARD: FitnessDashboard = {
  overview: {
    totalWorkouts: 0,
    completedWorkouts: 0,
    inProgressWorkouts: 0,
    cancelledWorkouts: 0,
    totalSets: 0,
    totalReps: 0,
    totalVolumeKg: 0,
    totalDurationSeconds: 0,
    averageDurationSeconds: 0,
  },
  activity: { weekly: [], monthly: [] },
  personalRecords: [],
  recentWorkouts: [],
  bodyProgress: null,
};

function formatDuration(seconds: number) {
  const totalMinutes = Math.floor((seconds || 0) / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} min`;
  return `${hours} hr ${minutes} min`;
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

export default function HomeScreen() {
  const scheme = useColorScheme();
  const c = Colors[scheme];
  const styles = useMemo(() => createStyles(c), [c]);
  const { logout } = useAuth();
  const [dashboard, setDashboard] = useState<FitnessDashboard>(EMPTY_DASHBOARD);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const result = await fitnessService.getDashboard();
      setDashboard(result ?? EMPTY_DASHBOARD);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load your dashboard.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleLogout = async () => {
    try {
      await logout();
      router.replace('/(auth)/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Logout failed.');
    }
  };

  const overview = dashboard.overview;
  const weeklyCount = dashboard.activity.weekly.reduce((sum, day) => sum + day.workouts, 0);
  const recentWorkouts = dashboard.recentWorkouts.slice(0, 4);

  return (
    <View style={styles.container}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadDashboard(true)} tintColor={c.accent} />}
      >
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>FITGENIUS AI</Text>
            <Text style={styles.heading}>Your fitness dashboard</Text>
            <Text style={styles.subtitle}>Your progress, powered by your workout data.</Text>
          </View>
          <Pressable style={styles.logoutButton} onPress={handleLogout} accessibilityRole="button">
            <Text style={styles.logoutText}>Log out</Text>
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.stateCard}>
            <ActivityIndicator size="large" color={c.accent} />
            <Text style={styles.stateText}>Loading your fitness data…</Text>
          </View>
        ) : error ? (
          <View style={styles.stateCard}>
            <Text style={styles.stateTitle}>Couldn't load your dashboard</Text>
            <Text style={styles.stateText}>{error}</Text>
            <Pressable style={styles.retryButton} onPress={() => loadDashboard()}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.goalCard}>
              <View style={styles.goalTop}>
                <View>
                  <Text style={styles.goalLabel}>THIS WEEK</Text>
                  <Text style={styles.goalTitle}>Workout consistency</Text>
                </View>
                <Text style={styles.goalEmoji}>⚡</Text>
              </View>
              <Text style={styles.goalPercent}>{weeklyCount}</Text>
              <Text style={styles.goalCaption}>completed workouts in the last 7 days</Text>
              <Text style={styles.goalFooter}>Keep showing up. Every completed session counts.</Text>
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Your totals</Text>
              <Text style={styles.sectionSubtitle}>All-time</Text>
            </View>
            <View style={styles.statsGrid}>
              <StatCard icon="🏋️" title="Completed" value={String(overview.completedWorkouts)} unit="workouts" color={c.success} styles={styles} />
              <StatCard icon="⏱️" title="Training time" value={formatDuration(overview.totalDurationSeconds)} unit="total time" color={c.accent} styles={styles} />
              <StatCard icon="🔁" title="Sets" value={String(overview.totalSets)} unit="completed sets" color={c.warning} styles={styles} />
              <StatCard icon="💪" title="Volume" value={`${Number(overview.totalVolumeKg || 0).toLocaleString()} kg`} unit={`${overview.totalReps} total reps`} color="#55A9E8" styles={styles} />
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent workouts</Text>
              <Text style={styles.sectionSubtitle}>{recentWorkouts.length} shown</Text>
            </View>
            {recentWorkouts.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>Your workout history starts here</Text>
                <Text style={styles.emptyText}>Complete your first workout and it will appear here.</Text>
              </View>
            ) : recentWorkouts.map((workout) => (
              <View key={workout.id} style={styles.workoutCard}>
                <View style={styles.workoutIcon}><Text style={{ fontSize: 25 }}>🏋️</Text></View>
                <View style={styles.workoutInfo}>
                  <Text style={styles.workoutTitle}>{workout.status === 'completed' ? 'Completed workout' : workout.status === 'in_progress' ? 'Workout in progress' : 'Cancelled workout'}</Text>
                  <Text style={styles.workoutMeta}>{formatDate(workout.startedAt)} · {workout.exerciseCount} exercises</Text>
                  <Text style={styles.workoutDifficulty}>{workout.durationSeconds ? formatDuration(workout.durationSeconds) : workout.status.replace('_', ' ').toUpperCase()}</Text>
                </View>
              </View>
            ))}

            {dashboard.personalRecords.length > 0 && (
              <>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Personal records</Text>
                  <Text style={styles.sectionSubtitle}>Top exercises</Text>
                </View>
                {dashboard.personalRecords.slice(0, 3).map((record) => (
                  <View key={record.exerciseName} style={styles.recordRow}>
                    <Text style={styles.recordName}>{record.exerciseName}</Text>
                    <Text style={styles.recordValue}>{record.maxWeightKg} kg</Text>
                  </View>
                ))}
              </>
            )}
          </>
        )}
        <Text style={styles.footer}>BUILT FOR YOUR NEXT LEVEL · FITGENIUS</Text>
      </ScrollView>
    </View>
  );
}

function StatCard({ icon, title, value, unit, color, styles }: {
  icon: string; title: string; value: string; unit: string; color: string;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={styles.statCard}>
      <View style={styles.statTop}>
        <Text style={{ fontSize: 22 }}>{icon}</Text>
        <View style={[styles.statDot, { backgroundColor: color }]} />
      </View>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statUnit}>{unit}</Text>
    </View>
  );
}

function createStyles(c: typeof Colors.light) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background },
    scroll: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 35 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 25, gap: 12 },
    eyebrow: { color: c.accent, fontSize: 11, fontWeight: '800', letterSpacing: 2, marginBottom: 8 },
    heading: { color: c.text, fontSize: 23, fontWeight: '800' },
    subtitle: { color: c.textSecondary, fontSize: 13, marginTop: 5 },
    logoutButton: { paddingHorizontal: 13, paddingVertical: 10, borderRadius: 12, backgroundColor: c.accentSoft },
    logoutText: { color: c.tint, fontSize: 12, fontWeight: '800' },
    goalCard: { backgroundColor: c.surface, borderRadius: 24, padding: 20, borderWidth: 1, borderColor: c.border, marginBottom: 28 },
    goalTop: { flexDirection: 'row', justifyContent: 'space-between' },
    goalLabel: { color: c.accent, fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
    goalTitle: { color: c.text, fontSize: 19, fontWeight: '800', marginTop: 7 },
    goalEmoji: { fontSize: 26 },
    goalPercent: { color: c.accent, fontSize: 42, fontWeight: '900', marginTop: 18 },
    goalCaption: { color: c.textSecondary, fontSize: 12, marginTop: 1 },
    goalFooter: { color: c.textSecondary, fontSize: 11, marginTop: 15 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, marginTop: 5 },
    sectionTitle: { color: c.text, fontSize: 18, fontWeight: '800' },
    sectionSubtitle: { color: c.textSecondary, fontSize: 11 },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 28 },
    statCard: { width: '48%', flexGrow: 1, backgroundColor: c.surface, borderRadius: 19, padding: 16, borderWidth: 1, borderColor: c.border },
    statTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 15 },
    statDot: { width: 8, height: 8, borderRadius: 8 },
    statTitle: { color: c.textSecondary, fontSize: 12 },
    statValue: { color: c.text, fontSize: 22, fontWeight: '900', marginTop: 5 },
    statUnit: { color: c.textSecondary, fontSize: 11, marginTop: 3 },
    workoutCard: { backgroundColor: c.surface, borderRadius: 20, borderWidth: 1, borderColor: c.border, padding: 15, flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    workoutIcon: { width: 52, height: 52, borderRadius: 17, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center' },
    workoutInfo: { flex: 1, marginLeft: 13 },
    workoutTitle: { color: c.text, fontSize: 14, fontWeight: '800' },
    workoutMeta: { color: c.textSecondary, fontSize: 11, marginTop: 6 },
    workoutDifficulty: { color: c.accent, fontSize: 9, fontWeight: '900', marginTop: 8, letterSpacing: 1 },
    emptyCard: { backgroundColor: c.surface, borderRadius: 18, borderWidth: 1, borderColor: c.border, padding: 18, marginBottom: 20 },
    emptyTitle: { color: c.text, fontSize: 14, fontWeight: '800' },
    emptyText: { color: c.textSecondary, fontSize: 12, marginTop: 7, lineHeight: 18 },
    recordRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: c.surface, borderRadius: 14, borderWidth: 1, borderColor: c.border, padding: 15, marginBottom: 9 },
    recordName: { color: c.text, fontSize: 13, fontWeight: '700', flex: 1 },
    recordValue: { color: c.accent, fontSize: 13, fontWeight: '900' },
    stateCard: { minHeight: 180, justifyContent: 'center', alignItems: 'center', backgroundColor: c.surface, borderRadius: 20, borderWidth: 1, borderColor: c.border, padding: 22, gap: 12 },
    stateTitle: { color: c.text, fontSize: 16, fontWeight: '800', textAlign: 'center' },
    stateText: { color: c.textSecondary, fontSize: 12, textAlign: 'center', lineHeight: 18 },
    retryButton: { backgroundColor: c.accent, paddingHorizontal: 20, paddingVertical: 11, borderRadius: 12, marginTop: 5 },
    retryText: { color: '#17251B', fontSize: 12, fontWeight: '900' },
    footer: { textAlign: 'center', color: c.textSecondary, fontSize: 9, fontWeight: '700', letterSpacing: 1.5, marginTop: 30 },
  });
}
