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

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { fitnessService, FitnessAnalytics } from '@/services/fitness.service';

const EMPTY_ANALYTICS: FitnessAnalytics = {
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
  weeklyActivity: [],
  monthlyActivity: [],
  personalRecords: [],
  recentSessions: [],
};

function formatDuration(seconds: number) {
  const minutes = Math.floor((seconds || 0) / 60);
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return hours ? `${hours}h ${remainder}m` : `${remainder} min`;
}

export default function ProgressScreen() {
  const scheme = useColorScheme();
  const c = Colors[scheme];
  const styles = useMemo(() => createStyles(c), [c]);
  const [analytics, setAnalytics] = useState<FitnessAnalytics>(EMPTY_ANALYTICS);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const result = await fitnessService.getAnalytics();
      setAnalytics(result ?? EMPTY_ANALYTICS);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load your progress.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const overview = analytics.overview;
  const weeklyMax = Math.max(1, ...analytics.weeklyActivity.map((day) => day.workouts));

  return (
    <View style={styles.container}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadAnalytics(true)} tintColor={c.accent} />}
      >
        <Text style={styles.title}>Your Progress 📈</Text>
        <Text style={styles.subtitle}>Real workout analytics from your FitGenius account.</Text>

        {loading ? (
          <View style={styles.stateCard}>
            <ActivityIndicator size="large" color={c.accent} />
            <Text style={styles.stateText}>Loading your progress…</Text>
          </View>
        ) : error ? (
          <View style={styles.stateCard}>
            <Text style={styles.cardTitle}>Couldn't load progress</Text>
            <Text style={styles.stateText}>{error}</Text>
            <Pressable style={styles.retryButton} onPress={() => loadAnalytics()}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.summaryGrid}>
              <MetricCard label="COMPLETED WORKOUTS" value={String(overview.completedWorkouts)} description="Total completed sessions" styles={styles} />
              <MetricCard label="TOTAL TRAINING TIME" value={formatDuration(overview.totalDurationSeconds)} description="Across completed sessions" styles={styles} />
              <MetricCard label="TOTAL SETS" value={String(overview.totalSets)} description={`${overview.totalReps} total reps`} styles={styles} />
              <MetricCard label="TRAINING VOLUME" value={`${Number(overview.totalVolumeKg || 0).toLocaleString()} kg`} description="Weight × reps, completed sets" styles={styles} />
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Last 7 days</Text>
              <Text style={styles.cardDescription}>Completed workouts per day</Text>
              {analytics.weeklyActivity.length === 0 ? (
                <Text style={styles.emptyText}>No weekly activity data yet.</Text>
              ) : analytics.weeklyActivity.map((day) => {
                const label = new Date(`${day.date}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
                const width = `${Math.max(day.workouts > 0 ? 7 : 0, (day.workouts / weeklyMax) * 100)}%` as `${number}%`;
                return (
                  <View key={day.date} style={styles.activityRow}>
                    <Text style={styles.activityLabel}>{label}</Text>
                    <View style={styles.barTrack}><View style={[styles.barFill, { width }]} /></View>
                    <Text style={styles.activityCount}>{day.workouts}</Text>
                  </View>
                );
              })}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Monthly activity</Text>
              <Text style={styles.cardDescription}>Completed workouts over the last 6 months</Text>
              {analytics.monthlyActivity.length === 0 ? (
                <Text style={styles.emptyText}>No monthly activity data yet.</Text>
              ) : analytics.monthlyActivity.map((month) => {
                const date = new Date(`${month.month}-01T00:00:00`);
                const label = date.toLocaleDateString(undefined, { month: 'short', year: '2-digit' });
                return (
                  <View key={month.month} style={styles.monthRow}>
                    <Text style={styles.monthLabel}>{label}</Text>
                    <Text style={styles.monthValue}>{month.workouts} {month.workouts === 1 ? 'workout' : 'workouts'}</Text>
                  </View>
                );
              })}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Personal records 🏆</Text>
              <Text style={styles.cardDescription}>Best completed sets by exercise</Text>
              {analytics.personalRecords.length === 0 ? (
                <Text style={styles.emptyText}>Your personal records will appear after you log completed workout sets.</Text>
              ) : analytics.personalRecords.map((record) => (
                <View key={record.exerciseName} style={styles.recordRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.recordName}>{record.exerciseName}</Text>
                    <Text style={styles.recordMeta}>{record.totalSets} sets · {record.maxReps} max reps</Text>
                  </View>
                  <Text style={styles.recordValue}>{record.maxWeightKg} kg</Text>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function MetricCard({ label, value, description, styles }: {
  label: string; value: string; description: string; styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricDescription}>{description}</Text>
    </View>
  );
}

function createStyles(c: typeof Colors.light) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background },
    content: { padding: 22, paddingTop: 65, paddingBottom: 35 },
    title: { color: c.text, fontSize: 27, fontWeight: '900' },
    subtitle: { color: c.textSecondary, fontSize: 13, marginTop: 8, marginBottom: 25, lineHeight: 19 },
    summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 5 },
    metricCard: { width: '48%', flexGrow: 1, backgroundColor: c.surface, borderColor: c.border, borderWidth: 1, borderRadius: 18, padding: 16, marginBottom: 12 },
    metricLabel: { color: c.textSecondary, fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
    metricValue: { color: c.accent, fontSize: 25, fontWeight: '900', marginTop: 12 },
    metricDescription: { color: c.textSecondary, fontSize: 10, marginTop: 7, lineHeight: 15 },
    card: { backgroundColor: c.surface, borderColor: c.border, borderWidth: 1, borderRadius: 20, padding: 18, marginBottom: 15 },
    cardTitle: { color: c.text, fontSize: 16, fontWeight: '900' },
    cardDescription: { color: c.textSecondary, fontSize: 11, marginTop: 5, marginBottom: 17 },
    activityRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 13 },
    activityLabel: { width: 34, color: c.textSecondary, fontSize: 11 },
    barTrack: { flex: 1, height: 9, backgroundColor: c.surfaceSecondary, borderRadius: 10, overflow: 'hidden' },
    barFill: { height: '100%', backgroundColor: c.accent, borderRadius: 10 },
    activityCount: { width: 20, textAlign: 'right', color: c.text, fontSize: 11, fontWeight: '800' },
    monthRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.border },
    monthLabel: { color: c.textSecondary, fontSize: 12 },
    monthValue: { color: c.text, fontSize: 12, fontWeight: '800' },
    recordRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.border, gap: 12 },
    recordName: { color: c.text, fontSize: 13, fontWeight: '800' },
    recordMeta: { color: c.textSecondary, fontSize: 10, marginTop: 4 },
    recordValue: { color: c.accent, fontSize: 14, fontWeight: '900' },
    emptyText: { color: c.textSecondary, fontSize: 12, lineHeight: 18 },
    stateCard: { minHeight: 170, justifyContent: 'center', alignItems: 'center', backgroundColor: c.surface, borderRadius: 20, borderWidth: 1, borderColor: c.border, padding: 22, gap: 12 },
    stateText: { color: c.textSecondary, fontSize: 12, textAlign: 'center', lineHeight: 18 },
    retryButton: { backgroundColor: c.accent, paddingHorizontal: 20, paddingVertical: 11, borderRadius: 12, marginTop: 5 },
    retryText: { color: '#17251B', fontSize: 12, fontWeight: '900' },
  });
}
