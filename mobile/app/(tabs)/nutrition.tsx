
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as ImagePicker from 'expo-image-picker';

import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { nutritionService } from '@/services/nutrition.service';
import NutritionPlanSection from '@/components/NutritionPlanSection';

type NutritionSummary = {
  consumed?: {
    calories?: number;
    proteinGrams?: number;
    carbohydrateGrams?: number;
    fatGrams?: number;
  };
  targets?: {
    calories?: number;
    proteinGrams?: number;
    carbohydrateGrams?: number;
    fatGrams?: number;
  } | null;
};

type MealEntry = {
  id?: string;
  _id?: string;
  foodName?: string;
  mealType?: string;
  quantity?: number;
  unit?: string;
  calories?: number;
  proteinGrams?: number;
  carbohydrateGrams?: number;
  fatGrams?: number;
  notes?: string | null;
};

type FoodForm = {
  foodName: string;
  mealType: string;
  quantity: string;
  unit: string;
  calories: string;
  proteinGrams: string;
  carbohydrateGrams: string;
  fatGrams: string;
  notes: string;
};

const EMPTY_FORM: FoodForm = {
  foodName: '',
  mealType: 'breakfast',
  quantity: '1',
  unit: 'serving',
  calories: '',
  proteinGrams: '',
  carbohydrateGrams: '',
  fatGrams: '',
  notes: '',
};

const MEALS = [
  { key: 'breakfast', title: 'Breakfast', emoji: '🌅' },
  { key: 'lunch', title: 'Lunch', emoji: '☀️' },
  { key: 'snack', title: 'Snacks', emoji: '🍎' },
  { key: 'dinner', title: 'Dinner', emoji: '🌙' },
];

function getToday() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export default function NutritionScreen() {
  const scheme = useColorScheme();
  const c = Colors[scheme];

  const [summary, setSummary] = useState<NutritionSummary>({});
  const [entries, setEntries] = useState<MealEntry[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');

  const [modalVisible, setModalVisible] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);

  const [form, setForm] = useState<FoodForm>(EMPTY_FORM);
  const [imageUri, setImageUri] = useState('');
  const [recognitionNotes, setRecognitionNotes] = useState('');

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
    },
    scroll: {
      padding: 20,
      paddingTop: 55,
      paddingBottom: 40,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 26,
    },
    eyebrow: {
      color: c.textSecondary,
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 2,
    },
    title: {
      color: '#FFFFFF',
      fontSize: 32,
      fontWeight: '800',
      marginTop: 5,
      letterSpacing: -0.8,
    },
    subtitle: {
      color: '#99999F',
      fontSize: 13,
      fontWeight: '400',
      letterSpacing: 0.2,
      marginTop: 5,
    },
    headerEmoji: {
      fontSize: 34,
    },
    center: {
      padding: 40,
      alignItems: 'center',
      gap: 12,
    },
    calorieCard: {
      backgroundColor: '#242429',
      borderRadius: 22,
      padding: 22,
      borderWidth: 1,
      borderColor: '#35353A',
    },
    cardEyebrow: {
      color: '#99999F',
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1.5,
    },
    calorieRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 18,
    },
    calorieNumber: {
      fontSize: 38,
      fontWeight: '800',
      color: '#FFFFFF',
      letterSpacing: -1,
    },
    calorieCaption: {
      color: '#99999F',
      fontSize: 13,
      marginTop: 3,
    },
    targetBox: {
      alignItems: 'flex-end',
    },
    targetNumber: {
      fontSize: 23,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    targetCaption: {
      color: '#99999F',
      fontSize: 12,
      marginTop: 3,
    },
    calorieTrack: {
      height: 7,
      backgroundColor: '#424247',
      borderRadius: 10,
      marginTop: 22,
      overflow: 'hidden',
    },
    calorieFill: {
      height: '100%',
      backgroundColor: '#FFFFFF',
      borderRadius: 10,
    },
    calorieFooter: {
      color: '#A1A1A6',
      fontSize: 12,
      marginTop: 12,
    },
    sectionTitle: {
      color: '#FFFFFF',
      fontSize: 19,
      fontWeight: '700',
      letterSpacing: -0.3,
      marginTop: 26,
      marginBottom: 14,
    },
    card: {
      backgroundColor: '#242429',
      borderRadius: 18,
      padding: 18,
      borderWidth: 1,
      borderColor: '#35353A',
    },
    macroHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 9,
    },
    macroLabel: {
      color: '#E8E8EA',
      fontWeight: '600',
      fontSize: 14,
    },
    macroValue: {
      color: '#99999F',
      fontSize: 13,
    },
    progressTrack: {
      height: 6,
      backgroundColor: '#414147',
      borderRadius: 10,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 10,
    },
    actionRow: {
      flexDirection: 'row',
      gap: 11,
      marginTop: 22,
    },
    actionButton: {
      flex: 1,
      backgroundColor: '#FFFFFF',
      padding: 15,
      borderRadius: 15,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 85,
    },
    scanButton: {
      backgroundColor: '#242429',
      borderWidth: 1,
      borderColor: '#414147',
    },
    actionEmoji: {
      fontSize: 23,
      marginBottom: 7,
    },
    actionText: {
      color: '#151515',
      fontSize: 13,
      fontWeight: '700',
      textAlign: 'center',
    },
    scanText: {
      color: '#FFFFFF',
    },
    mealHeading: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    entryCount: {
      color: '#99999F',
      fontSize: 12,
    },
    mealCard: {
      backgroundColor: '#242429',
      borderRadius: 17,
      padding: 17,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: '#35353A',
    },
    mealHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    mealTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
    },
    mealEmoji: {
      fontSize: 20,
    },
    mealTitle: {
      color: '#FFFFFF',
      fontSize: 15,
      fontWeight: '700',
    },
    mealCalories: {
      color: '#FFFFFF',
      fontWeight: '600',
      fontSize: 13,
    },
    emptyMeal: {
      color: '#85858D',
      fontSize: 13,
      marginTop: 15,
    },
    foodRow: {
      flexDirection: 'row',
      alignItems: 'center',
      borderTopWidth: 1,
      borderTopColor: '#38383D',
      paddingTop: 12,
      marginTop: 12,
    },
    foodName: {
      color: '#F1F1F3',
      fontSize: 14,
      fontWeight: '600',
    },
    foodQuantity: {
      color: '#929299',
      fontSize: 12,
      marginTop: 3,
    },
    foodCalories: {
      color: '#FFFFFF',
      fontSize: 13,
      fontWeight: '600',
    },
    errorCard: {
      backgroundColor: '#552B2B',
      padding: 14,
      borderRadius: 12,
      marginBottom: 15,
    },
    errorText: {
      color: '#FFFFFF',
      fontSize: 13,
    },
    retryText: {
      color: '#FFFFFF',
      fontWeight: '700',
      marginTop: 8,
    },
    note: {
      color: '#85858D',
      fontSize: 11,
      textAlign: 'center',
      paddingVertical: 15,
    },
    modal: {
      flex: 1,
      backgroundColor: c.background,
    },
    modalContent: {
      padding: 20,
      paddingTop: 55,
      paddingBottom: 40,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 22,
    },
    modalTitle: {
      color: '#FFFFFF',
      fontSize: 24,
      fontWeight: '800',
    },
    closeText: {
      color: '#99999F',
      fontSize: 25,
      padding: 5,
    },
    label: {
      color: '#E5E5E7',
      fontWeight: '600',
      fontSize: 13,
      marginBottom: 7,
      marginTop: 14,
    },
    input: {
      backgroundColor: '#1C1C20',
      color: '#FFFFFF',
      borderColor: '#35353A',
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 15,
    },
    mealChoices: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    mealChoice: {
      paddingVertical: 10,
      paddingHorizontal: 14,
      backgroundColor: '#242429',
      borderWidth: 1,
      borderColor: '#414147',
      borderRadius: 12,
    },
    mealChoiceActive: {
      backgroundColor: '#FFFFFF',
      borderColor: '#FFFFFF',
    },
    mealChoiceText: {
      color: '#D0D0D4',
      fontSize: 12,
      fontWeight: '600',
    },
    mealChoiceTextActive: {
      color: '#151515',
    },
    twoColumns: {
      flexDirection: 'row',
      gap: 10,
    },
    column: {
      flex: 1,
    },
    primaryButton: {
      backgroundColor: '#FFFFFF',
      borderRadius: 14,
      padding: 16,
      alignItems: 'center',
      marginTop: 22,
    },
    primaryButtonText: {
      color: '#151515',
      fontSize: 15,
      fontWeight: '700',
    },
    secondaryButton: {
      backgroundColor: '#242429',
      borderColor: '#414147',
      borderWidth: 1,
      borderRadius: 14,
      padding: 14,
      alignItems: 'center',
      marginTop: 10,
    },
    secondaryButtonText: {
      color: '#FFFFFF',
      fontWeight: '600',
    },
    preview: {
      height: 190,
      width: '100%',
      borderRadius: 14,
      marginTop: 12,
      backgroundColor: '#242429',
    },
    scanInfo: {
      backgroundColor: '#29292E',
      borderWidth: 1,
      borderColor: '#414147',
      borderRadius: 12,
      padding: 12,
      marginTop: 12,
    },
    scanInfoText: {
      color: '#D0D0D4',
      fontSize: 12,
    },
    disabled: {
      opacity: 0.5,
    },
    entryActions: {
      flexDirection: 'row',
      gap: 16,
      marginTop: 9,
    },
    editAction: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: '700',
    },
    deleteAction: {
      color: '#FF7777',
      fontSize: 12,
      fontWeight: '700',
    },
  });

  const loadNutrition = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);

    setError('');

    try {
      const date = getToday();

      const [summaryResult, entriesResult] = await Promise.all([
        nutritionService.getNutritionSummary({ date }),
        nutritionService.getNutritionEntries({ date }),
      ]);

      setSummary(summaryResult?.data?.summary ?? {});
      setEntries(entriesResult?.data?.entries ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not load nutrition.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadNutrition();
  }, [loadNutrition]);

  const updateForm = (key: keyof FoodForm, value: string) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const openAddMeal = () => {
    setEditingEntryId(null);
    setForm(EMPTY_FORM);
    setImageUri('');
    setRecognitionNotes('');
    setModalVisible(true);
  };

  const openEditMeal = (entry: MealEntry) => {
    const entryId = entry.id ?? entry._id;

    if (!entryId) {
      Alert.alert('Error', 'This meal cannot be edited because its ID is missing.');
      return;
    }

    setEditingEntryId(String(entryId));
    setImageUri('');
    setRecognitionNotes('');

    setForm({
      foodName: entry.foodName ?? '',
      mealType: entry.mealType ?? 'breakfast',
      quantity: String(entry.quantity ?? 1),
      unit: entry.unit ?? 'serving',
      calories: String(entry.calories ?? 0),
      proteinGrams: String(entry.proteinGrams ?? 0),
      carbohydrateGrams: String(entry.carbohydrateGrams ?? 0),
      fatGrams: String(entry.fatGrams ?? 0),
      notes: entry.notes ?? '',
    });

    setModalVisible(true);
  };

  const deleteMeal = (entry: MealEntry) => {
    const entryId = entry.id ?? entry._id;

    if (!entryId) {
      Alert.alert('Error', 'This meal cannot be deleted because its ID is missing.');
      return;
    }

    Alert.alert(
      'Delete meal?',
      `Are you sure you want to delete ${entry.foodName ?? 'this meal'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await nutritionService.deleteNutritionEntry(String(entryId));
              await loadNutrition(true);
              Alert.alert('Deleted', 'Meal deleted successfully.');
            } catch (err) {
              Alert.alert(
                'Delete failed',
                err instanceof Error ? err.message : 'Could not delete meal.'
              );
            }
          },
        },
      ]
    );
  };

  const openScanner = () => {
    setEditingEntryId(null);
    setForm(EMPTY_FORM);
    setImageUri('');
    setRecognitionNotes('');
    setModalVisible(true);

    Alert.alert(
      'AI Food Scanner',
      'Choose how you want to add your food photo.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Camera', onPress: () => void pickImage('camera') },
        { text: 'Gallery', onPress: () => void pickImage('gallery') },
      ]
    );
  };

  const pickImage = async (source: 'camera' | 'gallery') => {
    try {
      let result: ImagePicker.ImagePickerResult;

      if (source === 'camera') {
        const permission =
          await ImagePicker.requestCameraPermissionsAsync();

        if (!permission.granted) {
          Alert.alert(
            'Camera permission required',
            'Please allow camera access in your phone settings.'
          );
          return;
        }

        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          quality: 0.8,
        });
      } else {
        const permission =
          await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permission.granted) {
          Alert.alert(
            'Gallery permission required',
            'Please allow photo library access.'
          );
          return;
        }

        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          quality: 0.8,
        });
      }

      if (result.canceled || !result.assets?.length) return;

      const asset = result.assets[0];
      setImageUri(asset.uri);

      await scanFood(asset.uri, asset.mimeType ?? 'image/jpeg');
    } catch (err) {
      Alert.alert(
        'Image error',
        err instanceof Error ? err.message : 'Could not select image.'
      );
    }
  };

  const scanFood = async (uri: string, mimeType: string) => {
    setScanning(true);
    setRecognitionNotes('');

    try {
      const result = await nutritionService.recognizeFood(uri, mimeType);
      const recognition = result?.data?.recognition;
      const food = recognition?.foods?.[0];

      if (!food) {
        Alert.alert(
          'Food not recognized',
          'Try another clear photo with the food visible.'
        );
        return;
      }

      setForm((previous) => ({
        ...previous,
        foodName: food.foodName ?? '',
        quantity: String(food.estimatedQuantity ?? 1),
        unit: food.unit ?? 'serving',
        calories: String(food.calories ?? 0),
        proteinGrams: String(food.proteinGrams ?? 0),
        carbohydrateGrams: String(food.carbohydrateGrams ?? 0),
        fatGrams: String(food.fatGrams ?? 0),
      }));

      setRecognitionNotes(
        recognition.notes ??
          `AI estimated ${recognition.totalCalories ?? food.calories ?? 0} kcal.`
      );

      Alert.alert(
        'Food recognized!',
        `${food.foodName} detected. Review the estimated values before saving.`
      );
    } catch (err) {
      Alert.alert(
        'Recognition failed',
        err instanceof Error ? err.message : 'Could not recognize this food.'
      );
    } finally {
      setScanning(false);
    }
  };

  const saveMeal = async () => {
    const quantity = Number(form.quantity);
    const calories = Number(form.calories);
    const protein = Number(form.proteinGrams);
    const carbs = Number(form.carbohydrateGrams);
    const fat = Number(form.fatGrams);

    if (!form.foodName.trim()) {
      Alert.alert('Missing food', 'Please enter a food name.');
      return;
    }

    if (
      !Number.isFinite(quantity) || quantity <= 0 ||
      !Number.isFinite(calories) || calories < 0 ||
      !Number.isFinite(protein) || protein < 0 ||
      !Number.isFinite(carbs) || carbs < 0 ||
      !Number.isFinite(fat) || fat < 0
    ) {
      Alert.alert(
        'Invalid values',
        'Please enter valid quantity and nutrition values.'
      );
      return;
    }

    if (!form.unit.trim()) {
      Alert.alert('Missing unit', 'Please enter a food unit.');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        entryDate: getToday(),
        mealType: form.mealType,
        foodName: form.foodName.trim(),
        quantity,
        unit: form.unit.trim(),
        calories,
        proteinGrams: protein,
        carbohydrateGrams: carbs,
        fatGrams: fat,
        notes: form.notes.trim() || null,
      };

      if (editingEntryId) {
        await nutritionService.updateNutritionEntry(
          editingEntryId,
          payload
        );
      } else {
        await nutritionService.createNutritionEntry(payload);
      }

      setModalVisible(false);
      setEditingEntryId(null);
      setForm(EMPTY_FORM);
      setImageUri('');
      setRecognitionNotes('');

      await loadNutrition(true);

      Alert.alert(
        editingEntryId ? 'Meal updated' : 'Meal saved',
        editingEntryId
          ? 'Your food entry has been updated successfully.'
          : 'Your food entry has been added successfully.'
      );
    } catch (err) {
      Alert.alert(
        editingEntryId ? 'Could not update meal' : 'Could not save meal',
        err instanceof Error ? err.message : 'Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const consumed = summary.consumed ?? {};
  const targets = summary.targets ?? {};

  const calories = Number(consumed.calories ?? 0);
  const calorieTarget = Number(targets.calories ?? 0);

  const calorieProgress =
    calorieTarget > 0
      ? Math.min((calories / calorieTarget) * 100, 100)
      : 0;

  const MacroProgress = ({
    label,
    value,
    target,
  }: {
    label: string;
    value: number;
    target: number;
  }) => {
    const percentage =
      target > 0 ? Math.min((value / target) * 100, 100) : 0;

    return (
      <View style={{ marginTop: 18 }}>
        <View style={styles.macroHeader}>
          <Text style={styles.macroLabel}>{label}</Text>
          <Text style={styles.macroValue}>
            {Math.round(value)}g / {target > 0 ? `${Math.round(target)}g` : '--'}
          </Text>
        </View>

        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${percentage}%`,
                backgroundColor: '#FFFFFF',
              },
            ]}
          />
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadNutrition(true)}
            tintColor="#FFFFFF"
          />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>FITGENIUS</Text>
            <Text style={styles.title}>Nutrition</Text>
            <Text style={styles.subtitle}>
              Track your daily nutrition
            </Text>
          </View>

          <Text style={styles.headerEmoji}>🥗</Text>
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#FFFFFF" />
            <Text style={styles.subtitle}>Loading nutrition...</Text>
          </View>
        ) : (
          <>
            {error ? (
              <View style={styles.errorCard}>
                <Text style={styles.errorText}>{error}</Text>
                <Pressable onPress={() => loadNutrition()}>
                  <Text style={styles.retryText}>Try again</Text>
                </Pressable>
              </View>
            ) : null}

            <View style={styles.calorieCard}>
              <Text style={styles.cardEyebrow}>DAILY CALORIES</Text>

              <View style={styles.calorieRow}>
                <View>
                  <Text style={styles.calorieNumber}>
                    {Math.round(calories).toLocaleString()}
                  </Text>
                  <Text style={styles.calorieCaption}>
                    kcal consumed
                  </Text>
                </View>

                <View style={styles.targetBox}>
                  <Text style={styles.targetNumber}>
                    {calorieTarget > 0
                      ? Math.round(calorieTarget).toLocaleString()
                      : '--'}
                  </Text>
                  <Text style={styles.targetCaption}>
                    Daily target
                  </Text>
                </View>
              </View>

              <View style={styles.calorieTrack}>
                <View
                  style={[
                    styles.calorieFill,
                    { width: `${calorieProgress}%` },
                  ]}
                />
              </View>

              <Text style={styles.calorieFooter}>
                {calorieTarget > 0
                  ? `${Math.round(calorieTarget - calories)} kcal remaining`
                  : 'Create a nutrition plan to set your target'}
              </Text>
            </View>

            <Text style={styles.sectionTitle}>
              Macronutrients
            </Text>

            <View style={styles.card}>
              <MacroProgress
                label="Protein"
                value={Number(consumed.proteinGrams ?? 0)}
                target={Number(targets.proteinGrams ?? 0)}
              />

              <MacroProgress
                label="Carbohydrates"
                value={Number(consumed.carbohydrateGrams ?? 0)}
                target={Number(targets.carbohydrateGrams ?? 0)}
              />

              <MacroProgress
                label="Fat"
                value={Number(consumed.fatGrams ?? 0)}
                target={Number(targets.fatGrams ?? 0)}
              />
            </View>

            {/* Nutrition Plan Section */}
            <NutritionPlanSection />

            <View style={styles.actionRow}>
              <Pressable
                style={styles.actionButton}
                onPress={openAddMeal}
              >
                <Text style={styles.actionEmoji}>＋</Text>
                <Text style={styles.actionText}>Add Meal</Text>
              </Pressable>

              <Pressable
                style={[styles.actionButton, styles.scanButton]}
                onPress={openScanner}
                disabled={scanning}
              >
                <Text style={styles.actionEmoji}>📸</Text>
                <Text style={[styles.actionText, styles.scanText]}>
                  AI Food Scanner
                </Text>
              </Pressable>
            </View>

            <View style={styles.mealHeading}>
              <Text style={styles.sectionTitle}>Today's Meals</Text>
              <Text style={styles.entryCount}>
                {entries.length} entries
              </Text>
            </View>

            {MEALS.map((meal) => {
              const mealEntries = entries.filter(
                (entry) => entry.mealType?.toLowerCase() === meal.key
              );

              const mealCalories = mealEntries.reduce(
                (total, entry) =>
                  total + Number(entry.calories ?? 0),
                0
              );

              return (
                <View key={meal.key} style={styles.mealCard}>
                  <View style={styles.mealHeader}>
                    <View style={styles.mealTitleRow}>
                      <Text style={styles.mealEmoji}>
                        {meal.emoji}
                      </Text>
                      <Text style={styles.mealTitle}>
                        {meal.title}
                      </Text>
                    </View>

                    <Text style={styles.mealCalories}>
                      {Math.round(mealCalories)} kcal
                    </Text>
                  </View>

                  {mealEntries.length === 0 ? (
                    <Text style={styles.emptyMeal}>
                      No food entries yet
                    </Text>
                  ) : (
                    mealEntries.map((entry, index) => (
                      <View
                        key={
                          entry.id ??
                          entry._id ??
                          `${meal.key}-${index}`
                        }
                        style={styles.foodRow}
                      >
                        <View style={{ flex: 1 }}>
                          <Text style={styles.foodName}>
                            {entry.foodName ?? 'Food'}
                          </Text>

                          <Text style={styles.foodQuantity}>
                            {entry.quantity ?? ''} {entry.unit ?? ''}
                          </Text>

                          <View style={styles.entryActions}>
                            <Pressable
                              onPress={() => openEditMeal(entry)}
                              hitSlop={8}
                            >
                              <Text style={styles.editAction}>
                                Edit
                              </Text>
                            </Pressable>

                            <Pressable
                              onPress={() => deleteMeal(entry)}
                              hitSlop={8}
                            >
                              <Text style={styles.deleteAction}>
                                Delete
                              </Text>
                            </Pressable>
                          </View>
                        </View>

                        <Text style={styles.foodCalories}>
                          {Math.round(Number(entry.calories ?? 0))} kcal
                        </Text>
                      </View>
                    ))
                  )}
                </View>
              );
            })}

            <Text style={styles.note}>
              Nutrition values are estimates. Review them before saving.
            </Text>
          </>
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="slide"
        onRequestClose={() => {
          if (!saving && !scanning) {
            setModalVisible(false);
            setEditingEntryId(null);
          }
        }}
      >
        <View style={styles.modal}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.modalContent}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingEntryId ? 'Edit Meal' : 'Add Food'}
              </Text>

              <Pressable
                onPress={() => {
                  setModalVisible(false);
                  setEditingEntryId(null);
                }}
                disabled={saving || scanning}
              >
                <Text style={styles.closeText}>✕</Text>
              </Pressable>
            </View>

            <Text style={styles.label}>Food name *</Text>

            <TextInput
              style={styles.input}
              placeholder="e.g. Paneer, Rice, Banana"
              placeholderTextColor="#77777D"
              value={form.foodName}
              onChangeText={(value) => updateForm('foodName', value)}
            />

            <Text style={styles.label}>Meal type</Text>

            <View style={styles.mealChoices}>
              {MEALS.map((meal) => {
                const active = form.mealType === meal.key;

                return (
                  <Pressable
                    key={meal.key}
                    style={[
                      styles.mealChoice,
                      active && styles.mealChoiceActive,
                    ]}
                    onPress={() => updateForm('mealType', meal.key)}
                  >
                    <Text
                      style={[
                        styles.mealChoiceText,
                        active && styles.mealChoiceTextActive,
                      ]}
                    >
                      {meal.emoji} {meal.title}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.twoColumns}>
              <View style={styles.column}>
                <Text style={styles.label}>Quantity *</Text>

                <TextInput
                  style={styles.input}
                  value={form.quantity}
                  onChangeText={(value) => updateForm('quantity', value)}
                  keyboardType="decimal-pad"
                  placeholder="1"
                  placeholderTextColor="#77777D"
                />
              </View>

              <View style={styles.column}>
                <Text style={styles.label}>Unit *</Text>

                <TextInput
                  style={styles.input}
                  value={form.unit}
                  onChangeText={(value) => updateForm('unit', value)}
                  placeholder="serving"
                  placeholderTextColor="#77777D"
                />
              </View>
            </View>

            <Text style={styles.label}>Calories (kcal) *</Text>

            <TextInput
              style={styles.input}
              value={form.calories}
              onChangeText={(value) => updateForm('calories', value)}
              keyboardType="decimal-pad"
              placeholder="Calories"
              placeholderTextColor="#77777D"
            />

            <View style={styles.twoColumns}>
              <View style={styles.column}>
                <Text style={styles.label}>Protein (g)</Text>

                <TextInput
                  style={styles.input}
                  value={form.proteinGrams}
                  onChangeText={(value) =>
                    updateForm('proteinGrams', value)
                  }
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor="#77777D"
                />
              </View>

              <View style={styles.column}>
                <Text style={styles.label}>Carbs (g)</Text>

                <TextInput
                  style={styles.input}
                  value={form.carbohydrateGrams}
                  onChangeText={(value) =>
                    updateForm('carbohydrateGrams', value)
                  }
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor="#77777D"
                />
              </View>
            </View>

            <Text style={styles.label}>Fat (g)</Text>

            <TextInput
              style={styles.input}
              value={form.fatGrams}
              onChangeText={(value) => updateForm('fatGrams', value)}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor="#77777D"
            />

            <Text style={styles.label}>Notes (optional)</Text>

            <TextInput
              style={[
                styles.input,
                {
                  minHeight: 75,
                  textAlignVertical: 'top',
                },
              ]}
              value={form.notes}
              onChangeText={(value) => updateForm('notes', value)}
              placeholder="Any additional details"
              placeholderTextColor="#77777D"
              multiline
            />

            {imageUri ? (
              <Image
                source={{ uri: imageUri }}
                style={styles.preview}
                resizeMode="cover"
              />
            ) : null}

            {scanning ? (
              <View style={styles.scanInfo}>
                <ActivityIndicator color="#FFFFFF" />

                <Text style={[styles.scanInfoText, { marginTop: 8 }]}>
                  AI is analyzing your food photo...
                </Text>
              </View>
            ) : null}

            {recognitionNotes ? (
              <View style={styles.scanInfo}>
                <Text style={styles.scanInfoText}>
                  AI estimate: {recognitionNotes}
                </Text>
              </View>
            ) : null}

            <Pressable
              style={[
                styles.primaryButton,
                (saving || scanning) && styles.disabled,
              ]}
              onPress={saveMeal}
              disabled={saving || scanning}
            >
              {saving ? (
                <ActivityIndicator color="#151515" />
              ) : (
                <Text style={styles.primaryButtonText}>
                  {editingEntryId ? 'Update Meal' : 'Save Meal'}
                </Text>
              )}
            </Pressable>

            {!editingEntryId ? (
              <>
                <Pressable
                  style={styles.secondaryButton}
                  onPress={() => void pickImage('gallery')}
                  disabled={saving || scanning}
                >
                  <Text style={styles.secondaryButtonText}>
                    Scan from Gallery
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.secondaryButton}
                  onPress={() => void pickImage('camera')}
                  disabled={saving || scanning}
                >
                  <Text style={styles.secondaryButtonText}>
                    Take Food Photo
                  </Text>
                </Pressable>
              </>
            ) : null}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}
