
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { StatusBar } from 'expo-status-bar';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { workoutService } from '@/services/workout.service';

type AnyRecord = Record<string, any>;
type ScreenMode = 'plans' | 'detail' | 'active' | 'history';

function unwrap<T = any>(response: AnyRecord): T {
  return response?.data as T;
}

function formatDate(value?: string) {
  if (!value) return 'Date unavailable';

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleDateString();
}

function formatDuration(seconds?: number | null) {
  if (seconds == null) return '—';

  const minutes = Math.max(0, Math.floor(seconds / 60));

  return minutes < 60
    ? `${minutes} min`
    : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

// Live workout timer formatter
function formatElapsed(startedAt: string, now: number) {
  const start = new Date(startedAt).getTime();

  if (!Number.isFinite(start)) return '00:00:00';

  const totalSeconds = Math.max(
    0,
    Math.floor((now - start) / 1000)
  );

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, '0'))
    .join(':');
}

export default function WorkoutsScreen() {
  const scheme = useColorScheme();
  const c = Colors[scheme];
  const styles = useMemo(() => createStyles(c), [c]);

  const [mode, setMode] = useState<ScreenMode>('plans');
  const [plans, setPlans] = useState<AnyRecord[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<AnyRecord | null>(null);
  const [activeSession, setActiveSession] = useState<AnyRecord | null>(null);
  const [history, setHistory] = useState<AnyRecord[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const [showPlanForm, setShowPlanForm] = useState(false);
  const [showExerciseForm, setShowExerciseForm] = useState(false);

  const [planName, setPlanName] = useState('');
  const [planDescription, setPlanDescription] = useState('');

  const [exerciseName, setExerciseName] = useState('');
  const [exerciseMuscle, setExerciseMuscle] = useState('full_body');
  const [exerciseSets, setExerciseSets] = useState('3');
  const [exerciseReps, setExerciseReps] = useState('12');
  const [exerciseRest, setExerciseRest] = useState('60');

  const [weightByExercise, setWeightByExercise] = useState<Record<string, string>>({});
  const [repsByExercise, setRepsByExercise] = useState<Record<string, string>>({});

  // Timer state
  const [clockNow, setClockNow] = useState(Date.now());

  // Update timer every second while a workout is active
  useEffect(() => {
    if (mode !== 'active' || !activeSession?.startedAt) {
      return;
    }

    setClockNow(Date.now());

    const timer = setInterval(() => {
      setClockNow(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, [mode, activeSession?.startedAt]);

  const loadAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);

    setError('');

    try {
      const [
        plansResult,
        activeResult,
        historyResult,
      ] = await Promise.all([
        workoutService.getWorkoutPlans(),
        workoutService.getActiveWorkout(),
        workoutService.getWorkoutHistory(),
      ]);

      setPlans(unwrap<AnyRecord[]>(plansResult) || []);
      setActiveSession(unwrap<AnyRecord | null>(activeResult) || null);
      setHistory(unwrap<AnyRecord[]>(historyResult) || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not load workouts.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const refreshActive = useCallback(async () => {
    const response = await workoutService.getActiveWorkout();

    setActiveSession(
      unwrap<AnyRecord | null>(response) || null
    );
  }, []);

  const openPlan = async (plan: AnyRecord) => {
    setBusy(true);
    setError('');

    try {
      const response = await workoutService.getWorkoutPlan(plan.id);

      setSelectedPlan(unwrap<AnyRecord>(response));
      setMode('detail');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not open workout plan.'
      );
    } finally {
      setBusy(false);
    }
  };

  const createPlan = async () => {
    if (planName.trim().length < 3) {
      Alert.alert(
        'Plan name required',
        'Enter at least 3 characters for the plan name.'
      );
      return;
    }

    setBusy(true);

    try {
      const response = await workoutService.createWorkoutPlan({
        name: planName.trim(),
        description: planDescription.trim() || undefined,
        difficulty: 'beginner',
        durationWeeks: 4,
        daysPerWeek: 3,
      });

      const created = unwrap<AnyRecord>(response);

      setPlanName('');
      setPlanDescription('');
      setShowPlanForm(false);

      await loadAll(true);

      if (created?.id) {
        const detail = await workoutService.getWorkoutPlan(created.id);

        setSelectedPlan(unwrap<AnyRecord>(detail));
        setMode('detail');
        setShowExerciseForm(true);
      }
    } catch (err) {
      Alert.alert(
        'Could not create plan',
        err instanceof Error ? err.message : 'Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  const addExercise = async () => {
    if (!selectedPlan?.id || exerciseName.trim().length < 2) {
      Alert.alert(
        'Exercise name required',
        'Enter at least 2 characters.'
      );
      return;
    }

    const allowedMuscles = [
      'chest',
      'back',
      'shoulders',
      'biceps',
      'triceps',
      'legs',
      'core',
      'full_body',
    ];

    const muscleGroup = allowedMuscles.includes(
      exerciseMuscle.toLowerCase()
    )
      ? exerciseMuscle.toLowerCase()
      : 'full_body';

    setBusy(true);

    try {
      await workoutService.createExercise(selectedPlan.id, {
        name: exerciseName.trim(),
        muscleGroup: muscleGroup as any,
        sets: Math.max(1, Math.min(20, Number(exerciseSets) || 3)),
        reps: Math.max(1, Math.min(100, Number(exerciseReps) || 12)),
        restSeconds: Math.max(0, Math.min(600, Number(exerciseRest) || 60)),
        dayNumber: 1,
        sortOrder: (selectedPlan.exercises?.length || 0) + 1,
      });

      setExerciseName('');
      setShowExerciseForm(false);

      const refreshed = await workoutService.getWorkoutPlan(
        selectedPlan.id
      );

      setSelectedPlan(unwrap<AnyRecord>(refreshed));
    } catch (err) {
      Alert.alert(
        'Could not add exercise',
        err instanceof Error ? err.message : 'Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  const startWorkout = async () => {
    if (!selectedPlan?.id) return;

    setBusy(true);

    try {
      const response = await workoutService.startWorkout({
        workoutPlanId: selectedPlan.id,
      });

      setActiveSession(unwrap<AnyRecord>(response));
      setClockNow(Date.now());
      setMode('active');

      await loadAll(true);

      setMode('active');
    } catch (err) {
      Alert.alert(
        'Could not start workout',
        err instanceof Error ? err.message : 'Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  const logSet = async (exercise: AnyRecord) => {
    if (!activeSession?.id || !exercise?.id) return;

    const currentSets = Array.isArray(exercise.sets)
      ? exercise.sets
      : [];

    const setNumber =
      currentSets.reduce(
        (max: number, item: AnyRecord) =>
          Math.max(max, Number(item.setNumber) || 0),
        0
      ) + 1;

    const weightKg = Number(
      weightByExercise[exercise.id] ?? '0'
    );

    const reps = Number(
      repsByExercise[exercise.id] ??
      exercise.plannedReps ??
      0
    );

    if (
      !Number.isFinite(weightKg) ||
      weightKg < 0 ||
      !Number.isInteger(reps) ||
      reps < 0
    ) {
      Alert.alert(
        'Check set values',
        'Weight must be 0 or more and reps must be a whole number.'
      );
      return;
    }

    setBusy(true);

    try {
      await workoutService.logSet(
        activeSession.id,
        exercise.id,
        {
          setNumber,
          weightKg,
          reps,
          isCompleted: true,
        }
      );

      await refreshActive();
    } catch (err) {
      Alert.alert(
        'Could not log set',
        err instanceof Error ? err.message : 'Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  const completeWorkout = async () => {
    if (!activeSession?.id) return;

    Alert.alert(
      'Complete workout?',
      'Your workout will be saved to history.',
      [
        {
          text: 'Keep training',
          style: 'cancel',
        },
        {
          text: 'Complete',
          onPress: async () => {
            setBusy(true);

            try {
              await workoutService.completeWorkout(activeSession.id);

              setActiveSession(null);

              await loadAll(true);

              setMode('history');

              Alert.alert(
                'Workout completed',
                'Great work. Your session has been saved!'
              );
            } catch (err) {
              Alert.alert(
                'Could not complete workout',
                err instanceof Error
                  ? err.message
                  : 'Please try again.'
              );
            } finally {
              setBusy(false);
            }
          },
        },
      ]
    );
  };

  const onRefresh = () => {
    setRefreshing(true);
    void loadAll(true);
  };

  const renderHeader = (title: string, subtitle: string) => (
    <View style={styles.header}>
      <Text style={styles.eyebrow}>FITGENIUS TRAINING</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );

  const renderPlans = () => (
    <>
      {renderHeader(
        'Your workouts',
        'Build a plan, train consistently, and track every set.'
      )}

      {activeSession ? (
        <Pressable
          style={styles.activeBanner}
          onPress={() => setMode('active')}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.activeEyebrow}>
              WORKOUT IN PROGRESS
            </Text>

            <Text style={styles.activeTitle}>
              Resume your session
            </Text>

            <Text style={styles.activeMeta}>
              {activeSession.exercises?.length || 0} exercises · Started{' '}
              {formatDate(activeSession.startedAt)}
            </Text>
          </View>

          <Text style={styles.bannerArrow}>→</Text>
        </Pressable>
      ) : null}

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Workout plans</Text>

        <Pressable
          onPress={() => setShowPlanForm((value) => !value)}
        >
          <Text style={styles.link}>
            {showPlanForm ? 'Cancel' : '+ Create plan'}
          </Text>
        </Pressable>
      </View>

      {showPlanForm ? (
        <View style={styles.formCard}>
          <Text style={styles.cardTitle}>
            Create a workout plan
          </Text>

          <TextInput
            value={planName}
            onChangeText={setPlanName}
            placeholder="Plan name (e.g. Push Pull Legs)"
            placeholderTextColor={c.textSecondary}
            style={styles.input}
          />

          <TextInput
            value={planDescription}
            onChangeText={setPlanDescription}
            placeholder="Description (optional)"
            placeholderTextColor={c.textSecondary}
            style={[styles.input, styles.multiline]}
            multiline
          />

          <PrimaryButton
            label="Create plan"
            onPress={createPlan}
            disabled={busy}
            styles={styles}
          />
        </View>
      ) : null}

      {plans.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>🏋️</Text>

          <Text style={styles.cardTitle}>
            No workout plans yet
          </Text>

          <Text style={styles.muted}>
            Create your first plan, add exercises, and start training.
          </Text>

          <PrimaryButton
            label="Create your first plan"
            onPress={() => setShowPlanForm(true)}
            styles={styles}
          />
        </View>
      ) : (
        plans.map((plan) => (
          <Pressable
            key={plan.id}
            style={styles.planCard}
            onPress={() => void openPlan(plan)}
          >
            <View style={styles.planIcon}>
              <Text style={{ fontSize: 24 }}>💪</Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{plan.name}</Text>

              <Text style={styles.muted} numberOfLines={2}>
                {plan.description || 'Personal workout plan'}
              </Text>

              <Text style={styles.planMeta}>
                {plan.daysPerWeek || 3} days/week ·{' '}
                {plan.durationWeeks || 4} weeks ·{' '}
                {plan.difficulty || 'beginner'}
              </Text>
            </View>

            <Text style={styles.chevron}>›</Text>
          </Pressable>
        ))
      )}

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Your training</Text>

        <Pressable onPress={() => setMode('history')}>
          <Text style={styles.link}>View history →</Text>
        </Pressable>
      </View>

      <View style={styles.smallActionRow}>
        <Pressable
          style={styles.smallAction}
          onPress={() => setMode('history')}
        >
          <Text style={styles.smallActionIcon}>📅</Text>
          <Text style={styles.smallActionText}>
            Workout history
          </Text>
        </Pressable>

        <Pressable
          style={styles.smallAction}
          onPress={() => void loadAll(true)}
        >
          <Text style={styles.smallActionIcon}>↻</Text>
          <Text style={styles.smallActionText}>
            Refresh data
          </Text>
        </Pressable>
      </View>
    </>
  );

  const renderDetail = () => {
    const exercises = selectedPlan?.exercises || [];

    return (
      <>
        <Pressable onPress={() => setMode('plans')}>
          <Text style={styles.backLink}>
            ‹ All workout plans
          </Text>
        </Pressable>

        {renderHeader(
          selectedPlan?.name || 'Workout plan',
          selectedPlan?.description ||
            'Review exercises and start your session.'
        )}

        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>
            {exercises.length}
          </Text>

          <Text style={styles.summaryLabel}>
            EXERCISES IN THIS PLAN
          </Text>

          <Text style={styles.muted}>
            {selectedPlan?.daysPerWeek || 3} training days per week ·{' '}
            {selectedPlan?.durationWeeks || 4} weeks
          </Text>
        </View>

        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Exercise list</Text>

          <Pressable
            onPress={() =>
              setShowExerciseForm((value) => !value)
            }
          >
            <Text style={styles.link}>
              {showExerciseForm ? 'Cancel' : '+ Add exercise'}
            </Text>
          </Pressable>
        </View>

        {showExerciseForm ? (
          <View style={styles.formCard}>
            <Text style={styles.cardTitle}>Add exercise</Text>

            <TextInput
              value={exerciseName}
              onChangeText={setExerciseName}
              placeholder="Exercise name"
              placeholderTextColor={c.textSecondary}
              style={styles.input}
            />

            <TextInput
              value={exerciseMuscle}
              onChangeText={setExerciseMuscle}
              placeholder="Muscle group (chest, back, legs...)"
              placeholderTextColor={c.textSecondary}
              style={styles.input}
              autoCapitalize="none"
            />

            <View style={styles.inputRow}>
              <TextInput
                value={exerciseSets}
                onChangeText={setExerciseSets}
                keyboardType="number-pad"
                placeholder="Sets"
                placeholderTextColor={c.textSecondary}
                style={[styles.input, styles.flexInput]}
              />

              <TextInput
                value={exerciseReps}
                onChangeText={setExerciseReps}
                keyboardType="number-pad"
                placeholder="Reps"
                placeholderTextColor={c.textSecondary}
                style={[styles.input, styles.flexInput]}
              />

              <TextInput
                value={exerciseRest}
                onChangeText={setExerciseRest}
                keyboardType="number-pad"
                placeholder="Rest sec"
                placeholderTextColor={c.textSecondary}
                style={[styles.input, styles.flexInput]}
              />
            </View>

            <PrimaryButton
              label="Save exercise"
              onPress={addExercise}
              disabled={busy}
              styles={styles}
            />
          </View>
        ) : null}

        {exercises.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.muted}>
              This plan has no exercises yet. Add at least one exercise before starting.
            </Text>
          </View>
        ) : (
          exercises.map((exercise: AnyRecord, index: number) => (
            <View
              key={exercise.id || index}
              style={styles.exerciseCard}
            >
              <View style={styles.exerciseNumber}>
                <Text style={styles.exerciseNumberText}>
                  {index + 1}
                </Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>
                  {exercise.name}
                </Text>

                <Text style={styles.muted}>
                  {exercise.muscleGroup || 'full body'} ·{' '}
                  {exercise.sets || 3} sets ×{' '}
                  {exercise.reps || 12} reps
                </Text>

                <Text style={styles.planMeta}>
                  Rest {exercise.restSeconds ?? 60}s · Day{' '}
                  {exercise.dayNumber || 1}
                </Text>
              </View>
            </View>
          ))
        )}

        <PrimaryButton
          label={busy ? 'Please wait…' : 'Start this workout  →'}
          onPress={startWorkout}
          disabled={busy || exercises.length === 0}
          styles={styles}
        />
      </>
    );
  };

  const renderActive = () => {
    if (!activeSession) {
      return (
        <View>
          {renderHeader(
            'No active workout',
            'Choose a plan to begin your next session.'
          )}

          <PrimaryButton
            label="Browse workout plans"
            onPress={() => setMode('plans')}
            styles={styles}
          />
        </View>
      );
    }

    const exercises = activeSession.exercises || [];

    return (
      <>
        <Pressable onPress={() => setMode('plans')}>
          <Text style={styles.backLink}>
            ‹ Workout plans
          </Text>
        </Pressable>

        {renderHeader(
          'You’re training 💪',
          'Log each completed set as you go.'
        )}

        {/* LIVE WORKOUT TIMER */}
        <View style={styles.activeSummary}>
          <Text style={styles.activeEyebrow}>
            WORKOUT DURATION
          </Text>

          <Text style={styles.timerValue}>
            {activeSession.startedAt
              ? formatElapsed(activeSession.startedAt, clockNow)
              : '00:00:00'}
          </Text>

          <Text style={styles.activeTitle}>
            Started: {formatDate(activeSession.startedAt)}
          </Text>

          <Text style={styles.muted}>
            {exercises.length} exercises ·{' '}
            {exercises.reduce(
              (sum: number, item: AnyRecord) =>
                sum + (item.sets?.length || 0),
              0
            )} sets logged
          </Text>
        </View>

        {exercises.map((exercise: AnyRecord, index: number) => (
          <View
            key={exercise.id || index}
            style={styles.exerciseActiveCard}
          >
            <Text style={styles.exerciseHeading}>
              {index + 1}. {exercise.name}
            </Text>

            <Text style={styles.muted}>
              Target: {exercise.plannedSets || 3} ×{' '}
              {exercise.plannedReps || 12} · Rest{' '}
              {exercise.restSeconds ?? 60}s
            </Text>

            <View style={styles.loggedSetWrap}>
              {(exercise.sets || []).map((set: AnyRecord) => (
                <View
                  key={set.id}
                  style={styles.loggedSet}
                >
                  <Text style={styles.loggedSetText}>
                    Set {set.setNumber}: {set.weightKg} kg ×{' '}
                    {set.reps} reps
                  </Text>

                  <Text style={styles.loggedCheck}>
                    {set.isCompleted ? '✓' : '•'}
                  </Text>
                </View>
              ))}

              {(exercise.sets || []).length === 0 ? (
                <Text style={styles.muted}>
                  No sets logged yet.
                </Text>
              ) : null}
            </View>

            <View style={styles.inputRow}>
              <View style={styles.flexInputWrap}>
                <Text style={styles.inputLabel}>
                  WEIGHT (KG)
                </Text>

                <TextInput
                  value={weightByExercise[exercise.id] ?? '0'}
                  onChangeText={(value) =>
                    setWeightByExercise((current) => ({
                      ...current,
                      [exercise.id]: value,
                    }))
                  }
                  keyboardType="decimal-pad"
                  style={styles.input}
                  placeholder="0"
                  placeholderTextColor={c.textSecondary}
                />
              </View>

              <View style={styles.flexInputWrap}>
                <Text style={styles.inputLabel}>
                  REPS
                </Text>

                <TextInput
                  value={
                    repsByExercise[exercise.id] ??
                    String(exercise.plannedReps || 12)
                  }
                  onChangeText={(value) =>
                    setRepsByExercise((current) => ({
                      ...current,
                      [exercise.id]: value,
                    }))
                  }
                  keyboardType="number-pad"
                  style={styles.input}
                  placeholder="12"
                  placeholderTextColor={c.textSecondary}
                />
              </View>
            </View>

            <Pressable
              style={styles.secondaryButton}
              onPress={() => void logSet(exercise)}
              disabled={busy}
            >
              <Text style={styles.secondaryButtonText}>
                ＋ Log completed set
              </Text>
            </Pressable>
          </View>
        ))}

        <PrimaryButton
          label={busy ? 'Saving…' : 'Complete workout'}
          onPress={completeWorkout}
          disabled={busy}
          styles={styles}
        />
      </>
    );
  };

  const renderHistory = () => (
    <>
      <Pressable onPress={() => setMode('plans')}>
        <Text style={styles.backLink}>
          ‹ Workout plans
        </Text>
      </Pressable>

      {renderHeader(
        'Workout history',
        'Your completed and cancelled sessions.'
      )}

      {history.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>📅</Text>

          <Text style={styles.cardTitle}>
            No workout history yet
          </Text>

          <Text style={styles.muted}>
            Completed workouts will appear here.
          </Text>
        </View>
      ) : (
        history.map((session, index) => (
          <View
            key={session.id || index}
            style={styles.historyCard}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>
                {session.workoutPlan?.name ||
                  session.name ||
                  `Workout session ${history.length - index}`}
              </Text>

              <Text style={styles.muted}>
                {formatDate(session.startedAt)} ·{' '}
                {session.exercises?.length || 0} exercises
              </Text>

              <Text style={styles.planMeta}>
                {formatDuration(session.durationSeconds)} ·{' '}
                {session.status || 'completed'}
              </Text>
            </View>

            <Text
              style={
                session.status === 'completed'
                  ? styles.historyCheck
                  : styles.historyMuted
              }
            >
              {session.status === 'completed' ? '✓' : '•'}
            </Text>
          </View>
        ))
      )}
    </>
  );

  return (
    <View style={styles.container}>
      <StatusBar
        style={scheme === 'dark' ? 'light' : 'dark'}
      />

      <View style={styles.modeBar}>
        {(['plans', 'active', 'history'] as ScreenMode[]).map(
          (item) => (
            <Pressable
              key={item}
              style={[
                styles.modeButton,
                mode === item && styles.modeButtonActive,
              ]}
              onPress={() => setMode(item)}
            >
              <Text
                style={[
                  styles.modeText,
                  mode === item && styles.modeTextActive,
                ]}
              >
                {item === 'plans'
                  ? 'Plans'
                  : item === 'active'
                    ? 'Active'
                    : 'History'}
              </Text>
            </Pressable>
          )
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color={c.accent}
          />
          <Text style={styles.muted}>
            Loading your workouts…
          </Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>
            {error}
          </Text>

          <PrimaryButton
            label="Try again"
            onPress={() => void loadAll()}
            styles={styles}
          />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={c.accent}
            />
          }
        >
          {mode === 'plans'
            ? renderPlans()
            : mode === 'detail'
              ? renderDetail()
              : mode === 'active'
                ? renderActive()
                : renderHistory()}

          <Text style={styles.footer}>
            CONSISTENCY BUILDS STRENGTH · FITGENIUS
          </Text>
        </ScrollView>
      )}
    </View>
  );
}

function PrimaryButton({
  label,
  onPress,
  disabled,
  styles,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <Pressable
      style={[
        styles.primaryButton,
        disabled && styles.disabledButton,
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={styles.primaryButtonText}>
        {label}
      </Text>
    </Pressable>
  );
}

function createStyles(c: typeof Colors.light) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
    },

    content: {
      padding: 20,
      paddingTop: 14,
      paddingBottom: 36,
    },

    modeBar: {
      flexDirection: 'row',
      paddingHorizontal: 18,
      paddingTop: 12,
      paddingBottom: 8,
      backgroundColor: c.surface,
      borderBottomWidth: 1,
      borderBottomColor: c.border,
    },

    modeButton: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: 10,
      borderRadius: 12,
    },

    modeButtonActive: {
      backgroundColor: c.accentSoft,
    },

    modeText: {
      color: c.textSecondary,
      fontSize: 13,
      fontWeight: '700',
    },

    modeTextActive: {
      color: c.tint,
    },

    header: {
      marginBottom: 22,
      marginTop: 10,
    },

    eyebrow: {
      color: c.accent,
      fontSize: 10,
      fontWeight: '900',
      letterSpacing: 1.5,
      marginBottom: 8,
    },

    title: {
      color: c.text,
      fontSize: 29,
      fontWeight: '900',
    },

    subtitle: {
      color: c.textSecondary,
      fontSize: 13,
      lineHeight: 20,
      marginTop: 7,
    },

    sectionRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 22,
      marginBottom: 12,
    },

    sectionTitle: {
      color: c.text,
      fontSize: 18,
      fontWeight: '800',
    },

    link: {
      color: c.tint,
      fontSize: 13,
      fontWeight: '800',
    },

    planCard: {
      backgroundColor: c.surface,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: 18,
      padding: 15,
      marginBottom: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },

    planIcon: {
      width: 48,
      height: 48,
      borderRadius: 15,
      backgroundColor: c.accentSoft,
      alignItems: 'center',
      justifyContent: 'center',
    },

    cardTitle: {
      color: c.text,
      fontSize: 15,
      fontWeight: '800',
      marginBottom: 5,
    },

    muted: {
      color: c.textSecondary,
      fontSize: 12,
      lineHeight: 18,
    },

    planMeta: {
      color: c.accent,
      fontSize: 11,
      fontWeight: '700',
      marginTop: 7,
      textTransform: 'capitalize',
    },

    chevron: {
      color: c.textSecondary,
      fontSize: 28,
    },

    activeBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 17,
      borderRadius: 18,
      backgroundColor: c.accentSoft,
      marginBottom: 18,
    },

    activeEyebrow: {
      color: c.tint,
      fontSize: 10,
      fontWeight: '900',
      letterSpacing: 1.2,
      marginBottom: 6,
    },

    activeTitle: {
      color: c.text,
      fontSize: 17,
      fontWeight: '900',
      marginBottom: 5,
    },

    activeMeta: {
      color: c.textSecondary,
      fontSize: 11,
    },

    bannerArrow: {
      color: c.tint,
      fontSize: 27,
      fontWeight: '800',
      marginLeft: 12,
    },

    emptyCard: {
      backgroundColor: c.surface,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: 20,
      padding: 22,
      alignItems: 'center',
      marginTop: 8,
      marginBottom: 18,
    },

    emptyIcon: {
      fontSize: 34,
      marginBottom: 12,
    },

    formCard: {
      backgroundColor: c.surface,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: 18,
      padding: 16,
      marginBottom: 16,
    },

    input: {
      backgroundColor: c.background,
      color: c.text,
      borderColor: c.border,
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 13,
      paddingVertical: 12,
      fontSize: 14,
      marginTop: 10,
    },

    multiline: {
      minHeight: 76,
      textAlignVertical: 'top',
    },

    inputRow: {
      flexDirection: 'row',
      gap: 9,
      marginTop: 3,
    },

    flexInput: {
      flex: 1,
      minWidth: 0,
    },

    flexInputWrap: {
      flex: 1,
    },

    primaryButton: {
      backgroundColor: c.tint,
      borderRadius: 14,
      paddingVertical: 15,
      paddingHorizontal: 18,
      alignItems: 'center',
      marginTop: 12,
    },

    primaryButtonText: {
      color: schemeText(c),
      fontSize: 14,
      fontWeight: '900',
    },

    disabledButton: {
      opacity: 0.55,
    },

    smallActionRow: {
      flexDirection: 'row',
      gap: 10,
    },

    smallAction: {
      flex: 1,
      backgroundColor: c.surface,
      borderColor: c.border,
      borderWidth: 1,
      borderRadius: 15,
      padding: 14,
    },

    smallActionIcon: {
      fontSize: 20,
      marginBottom: 8,
      color: c.accent,
    },

    smallActionText: {
      color: c.text,
      fontWeight: '700',
      fontSize: 12,
    },

    backLink: {
      color: c.tint,
      fontWeight: '800',
      fontSize: 13,
      marginBottom: 12,
    },

    summaryCard: {
      backgroundColor: c.surface,
      borderColor: c.border,
      borderWidth: 1,
      borderRadius: 18,
      padding: 18,
      marginBottom: 18,
    },

    summaryValue: {
      color: c.accent,
      fontSize: 34,
      fontWeight: '900',
    },

    summaryLabel: {
      color: c.textSecondary,
      fontSize: 10,
      fontWeight: '900',
      letterSpacing: 1,
      marginBottom: 8,
    },

    exerciseCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: c.surface,
      borderColor: c.border,
      borderWidth: 1,
      borderRadius: 15,
      padding: 14,
      marginBottom: 10,
    },

    exerciseNumber: {
      width: 34,
      height: 34,
      borderRadius: 12,
      backgroundColor: c.accentSoft,
      alignItems: 'center',
      justifyContent: 'center',
    },

    exerciseNumberText: {
      color: c.tint,
      fontWeight: '900',
    },

    activeSummary: {
      backgroundColor: c.accentSoft,
      borderRadius: 17,
      padding: 17,
      marginBottom: 18,
    },

    // Live timer styling
    timerValue: {
      color: c.tint,
      fontSize: 38,
      fontWeight: '900',
      letterSpacing: 2,
      marginVertical: 10,
      fontVariant: ['tabular-nums'],
    },

    exerciseActiveCard: {
      backgroundColor: c.surface,
      borderColor: c.border,
      borderWidth: 1,
      borderRadius: 18,
      padding: 15,
      marginBottom: 13,
    },

    exerciseHeading: {
      color: c.text,
      fontSize: 16,
      fontWeight: '900',
      marginBottom: 6,
    },

    loggedSetWrap: {
      marginTop: 12,
      marginBottom: 5,
    },

    loggedSet: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 7,
      borderBottomWidth: 1,
      borderBottomColor: c.border,
    },

    loggedSetText: {
      color: c.text,
      fontSize: 12,
      fontWeight: '600',
    },

    loggedCheck: {
      color: c.success,
      fontWeight: '900',
    },

    secondaryButton: {
      borderWidth: 1,
      borderColor: c.tint,
      borderRadius: 12,
      padding: 12,
      alignItems: 'center',
      marginTop: 10,
    },

    secondaryButtonText: {
      color: c.tint,
      fontWeight: '900',
      fontSize: 13,
    },

    inputLabel: {
      color: c.textSecondary,
      fontSize: 9,
      fontWeight: '900',
      marginTop: 12,
      letterSpacing: 0.8,
    },

    historyCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: c.surface,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: 16,
      padding: 15,
      marginBottom: 10,
    },

    historyCheck: {
      color: c.success,
      fontSize: 22,
      fontWeight: '900',
      marginLeft: 10,
    },

    historyMuted: {
      color: c.textSecondary,
      fontSize: 22,
      marginLeft: 10,
    },

    center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
      gap: 12,
    },

    errorText: {
      color: c.danger,
      textAlign: 'center',
      fontWeight: '700',
      marginBottom: 8,
    },

    footer: {
      color: c.textSecondary,
      fontSize: 9,
      fontWeight: '800',
      letterSpacing: 1.2,
      textAlign: 'center',
      marginTop: 28,
      marginBottom: 10,
    },
  });
}

function schemeText(c: typeof Colors.light) {
  return c === Colors.dark ? '#101820' : '#FFFFFF';
}
