
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { nutritionService } from '@/services/nutrition.service';

type RecommendedMeal = {
  name: string;
  mealType: string;
  ingredients?: string[];
  calories?: number;
  proteinGrams?: number;
  carbohydrateGrams?: number;
  fatGrams?: number;
};

type NutritionPlan = {
  id?: string;
  _id?: string;
  name?: string;
  goalType?: string;
  dietaryPreference?: string;
  targetCalories?: number;
  proteinGrams?: number;
  carbohydrateGrams?: number;
  fatGrams?: number;
  meals?: RecommendedMeal[];
  isActive?: boolean;
  createdAt?: string;
};

type PlanForm = {
  age: string;
  sex: string;
  weightKg: string;
  heightCm: string;
  activityLevel: string;
  goalType: string;
  dietaryPreference: string;
  mealsPerDay: string;
  allergies: string;
  excludedFoods: string;
};

const INITIAL_FORM: PlanForm = {
  age: '25',
  sex: 'male',
  weightKg: '70',
  heightCm: '170',
  activityLevel: 'moderately_active',
  goalType: 'maintain_weight',
  dietaryPreference: 'vegetarian',
  mealsPerDay: '4',
  allergies: '',
  excludedFoods: '',
};

const OPTIONS = {
  sex: [
    { label: 'Male', value: 'male' },
    { label: 'Female', value: 'female' },
  ],
  goalType: [
    { label: 'Lose Weight', value: 'weight_loss' },
    { label: 'Build Muscle', value: 'muscle_gain' },
    { label: 'Maintain', value: 'maintain_weight' },
  ],
  dietaryPreference: [
    { label: 'Vegetarian', value: 'vegetarian' },
    { label: 'Eggetarian', value: 'eggetarian' },
    { label: 'Vegan', value: 'vegan' },
    { label: 'Non-Veg', value: 'non_vegetarian' },
  ],
  activityLevel: [
    { label: 'Sedentary', value: 'sedentary' },
    { label: 'Lightly Active', value: 'lightly_active' },
    { label: 'Moderate', value: 'moderately_active' },
    { label: 'Very Active', value: 'very_active' },
    { label: 'Extra Active', value: 'extra_active' },
  ],
};

export default function NutritionPlanSection() {
  const [plans, setPlans] = useState<NutritionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState<PlanForm>(INITIAL_FORM);

  const styles = createStyles();

  const loadPlans = useCallback(async () => {
    try {
      const response = await nutritionService.getNutritionPlans();
      setPlans(response?.data?.plans ?? []);
    } catch (error) {
      console.log('Nutrition plans loading error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPlans();
  }, [loadPlans]);

  const activePlan = plans.find((plan) => plan.isActive);
  const historyPlans = plans.filter((plan) => !plan.isActive);

  const updateField = (key: keyof PlanForm, value: string) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const createPlan = async () => {
    const age = Number(form.age);
    const weightKg = Number(form.weightKg);
    const heightCm = Number(form.heightCm);
    const mealsPerDay = Number(form.mealsPerDay);

    if (
      !Number.isInteger(age) || age < 18 || age > 100 ||
      !Number.isFinite(weightKg) || weightKg < 25 || weightKg > 300 ||
      !Number.isFinite(heightCm) || heightCm < 100 || heightCm > 250 ||
      !Number.isInteger(mealsPerDay) ||
      mealsPerDay < 2 || mealsPerDay > 6
    ) {
      Alert.alert(
        'Invalid details',
        'Check your age, weight, height and meals per day. Age must be 18 or above.'
      );
      return;
    }

    setSaving(true);

    try {
      const payload = {
        age,
        sex: form.sex,
        weightKg,
        heightCm,
        activityLevel: form.activityLevel,
        goalType: form.goalType,
        dietaryPreference: form.dietaryPreference,
        mealsPerDay,
        allergies: form.allergies
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        excludedFoods: form.excludedFoods
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
      };

      await nutritionService.createNutritionPlan(payload);

      setModalVisible(false);
      setForm(INITIAL_FORM);

      await loadPlans();

      Alert.alert(
        'Nutrition plan created',
        'Your new AI nutrition plan is ready!'
      );
    } catch (error) {
      Alert.alert(
        'Plan creation failed',
        error instanceof Error ? error.message : 'Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const deletePlan = (plan: NutritionPlan) => {
    const id = plan.id ?? plan._id;

    if (!id) {
      Alert.alert('Error', 'Plan ID is missing.');
      return;
    }

    Alert.alert(
      'Delete nutrition plan?',
      'This plan will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await nutritionService.deleteNutritionPlan(String(id));
              await loadPlans();
              Alert.alert('Deleted', 'Nutrition plan deleted.');
            } catch (error) {
              Alert.alert(
                'Delete failed',
                error instanceof Error ? error.message : 'Please try again.'
              );
            }
          },
        },
      ]
    );
  };

  const renderOptions = (
    field: 'sex' | 'goalType' | 'dietaryPreference' | 'activityLevel'
  ) => (
    <View style={styles.options}>
      {OPTIONS[field].map((option) => {
        const selected = form[field] === option.value;

        return (
          <Pressable
            key={option.value}
            onPress={() => updateField(field, option.value)}
            style={[styles.chip, selected && styles.chipActive]}
          >
            <Text style={[styles.chipText, selected && styles.chipTextActive]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  const renderInput = (
    label: string,
    field: keyof PlanForm,
    placeholder: string,
    numeric = false
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={form[field]}
        onChangeText={(value) => updateField(field, value)}
        placeholder={placeholder}
        placeholderTextColor="#77777D"
        keyboardType={numeric ? 'decimal-pad' : 'default'}
      />
    </View>
  );

  const renderPlan = (plan: NutritionPlan, active = false) => (
    <View key={plan.id ?? plan._id ?? plan.name} style={styles.planCard}>
      <View style={styles.planHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.planName}>
            {plan.name ?? 'FitGenius Nutrition Plan'}
          </Text>
          <Text style={styles.planSubtitle}>
            {(plan.goalType ?? 'maintain_weight').replace(/_/g, ' ')}
          </Text>
        </View>
        {active ? (
          <Text style={styles.activeBadge}>ACTIVE</Text>
        ) : null}
      </View>

      <View style={styles.targetGrid}>
        <View style={styles.targetItem}>
          <Text style={styles.targetValue}>
            {Math.round(Number(plan.targetCalories ?? 0))}
          </Text>
          <Text style={styles.targetLabel}>Calories</Text>
        </View>
        <View style={styles.targetItem}>
          <Text style={styles.targetValue}>
            {Math.round(Number(plan.proteinGrams ?? 0))}g
          </Text>
          <Text style={styles.targetLabel}>Protein</Text>
        </View>
        <View style={styles.targetItem}>
          <Text style={styles.targetValue}>
            {Math.round(Number(plan.carbohydrateGrams ?? 0))}g
          </Text>
          <Text style={styles.targetLabel}>Carbs</Text>
        </View>
        <View style={styles.targetItem}>
          <Text style={styles.targetValue}>
            {Math.round(Number(plan.fatGrams ?? 0))}g
          </Text>
          <Text style={styles.targetLabel}>Fat</Text>
        </View>
      </View>

      {plan.meals?.length ? (
        <>
          <Text style={styles.mealsTitle}>Recommended meals</Text>
          {plan.meals.map((meal, index) => (
            <View key={`${meal.name}-${index}`} style={styles.recommendedMeal}>
              <View style={{ flex: 1 }}>
                <Text style={styles.recommendedName}>{meal.name}</Text>
                <Text style={styles.recommendedType}>
                  {meal.mealType} · {Math.round(Number(meal.calories ?? 0))} kcal
                </Text>
                {meal.ingredients?.length ? (
                  <Text style={styles.ingredients}>
                    {meal.ingredients.join(', ')}
                  </Text>
                ) : null}
              </View>
              <Text style={styles.mealProtein}>
                {Math.round(Number(meal.proteinGrams ?? 0))}g protein
              </Text>
            </View>
          ))}
        </>
      ) : null}

      <Pressable
        style={styles.deleteButton}
        onPress={() => deletePlan(plan)}
      >
        <Text style={styles.deleteText}>Delete plan</Text>
      </Pressable>
    </View>
  );

  return (
    <View>
      <View style={styles.sectionHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.sectionTitle}>AI Nutrition Plan</Text>
          <Text style={styles.sectionSubtitle}>
            Personalized targets and meal recommendations
          </Text>
        </View>

        <Pressable
          style={styles.createButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.createButtonText}>+ Create</Text>
        </Pressable>
      </View>

      {loading ? (
        <ActivityIndicator color="#FFFFFF" style={{ margin: 20 }} />
      ) : activePlan ? (
        renderPlan(activePlan, true)
      ) : (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No active nutrition plan</Text>
          <Text style={styles.emptyText}>
            Create your personalized plan to get daily calorie targets,
            macros and recommended meals.
          </Text>
          <Pressable
            style={styles.emptyButton}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.emptyButtonText}>Create My Plan</Text>
          </Pressable>
        </View>
      )}

      {historyPlans.length > 0 ? (
        <>
          <Text style={styles.historyTitle}>Previous Plans</Text>
          {historyPlans.map((plan) => renderPlan(plan))}
        </>
      ) : null}

      <Modal
        visible={modalVisible}
        animationType="slide"
      onRequestClose={() => {
  if (!saving) {
    setModalVisible(false);
  }
}}
      >
        <View style={styles.modal}>
          <ScrollView
            contentContainerStyle={styles.modalContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Nutrition Plan</Text>
              <Pressable
                onPress={() => setModalVisible(false)}
                disabled={saving}
              >
                <Text style={styles.closeText}>×</Text>
              </Pressable>
            </View>

            <Text style={styles.sectionLabel}>Personal details</Text>

            <View style={styles.twoColumns}>
              <View style={{ flex: 1 }}>
                {renderInput('Age (18+)', 'age', '25', true)}
              </View>
              <View style={{ flex: 1 }}>
                {renderInput('Weight (kg)', 'weightKg', '70', true)}
              </View>
            </View>

            {renderInput('Height (cm)', 'heightCm', '170', true)}

            <Text style={styles.label}>Sex</Text>
            {renderOptions('sex')}

            <Text style={styles.sectionLabel}>Fitness goal</Text>
            {renderOptions('goalType')}

            <Text style={styles.sectionLabel}>Activity level</Text>
            {renderOptions('activityLevel')}

            <Text style={styles.sectionLabel}>Diet preference</Text>
            {renderOptions('dietaryPreference')}

            {renderInput('Meals per day (2–6)', 'mealsPerDay', '4', true)}

            <Text style={styles.sectionLabel}>Food restrictions</Text>
            {renderInput(
              'Allergies',
              'allergies',
              'e.g. peanuts, milk, soy'
            )}
            <Text style={styles.helper}>
              Separate multiple allergies with commas.
            </Text>

            {renderInput(
              'Foods to exclude',
              'excludedFoods',
              'e.g. mushrooms, seafood'
            )}
            <Text style={styles.helper}>
              Separate multiple foods with commas.
            </Text>

            <Pressable
              style={[styles.submitButton, saving && { opacity: 0.6 }]}
              onPress={createPlan}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#151515" />
              ) : (
                <Text style={styles.submitText}>Generate AI Nutrition Plan</Text>
              )}
            </Pressable>

            <Text style={styles.disclaimer}>
              Nutrition recommendations are estimates, not medical advice.
              Always verify ingredients and allergy safety.
            </Text>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

function createStyles() {
  return StyleSheet.create({
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 28,
      marginBottom: 14,
      gap: 10,
    },
    sectionTitle: {
      color: '#FFFFFF',
      fontSize: 19,
      fontWeight: '700',
    },
    sectionSubtitle: {
      color: '#99999F',
      fontSize: 12,
      marginTop: 5,
    },
    createButton: {
      backgroundColor: '#FFFFFF',
      paddingHorizontal: 15,
      paddingVertical: 11,
      borderRadius: 12,
    },
    createButtonText: {
      color: '#151515',
      fontSize: 12,
      fontWeight: '800',
    },
    planCard: {
      backgroundColor: '#242429',
      borderRadius: 18,
      borderWidth: 1,
      borderColor: '#35353A',
      padding: 17,
      marginBottom: 13,
    },
    planHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
    },
    planName: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '700',
    },
    planSubtitle: {
      color: '#99999F',
      fontSize: 12,
      textTransform: 'capitalize',
      marginTop: 5,
    },
    activeBadge: {
      color: '#151515',
      backgroundColor: '#FFFFFF',
      overflow: 'hidden',
      borderRadius: 6,
      paddingHorizontal: 8,
      paddingVertical: 5,
      fontSize: 9,
      fontWeight: '800',
    },
    targetGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginTop: 18,
      paddingVertical: 13,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: '#414147',
    },
    targetItem: {
      width: '50%',
      paddingVertical: 8,
    },
    targetValue: {
      color: '#FFFFFF',
      fontSize: 21,
      fontWeight: '800',
    },
    targetLabel: {
      color: '#99999F',
      fontSize: 11,
      marginTop: 3,
    },
    mealsTitle: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '700',
      marginTop: 18,
      marginBottom: 8,
    },
    recommendedMeal: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: '#38383D',
    },
    recommendedName: {
      color: '#F1F1F3',
      fontSize: 13,
      fontWeight: '700',
    },
    recommendedType: {
      color: '#B0B0B5',
      fontSize: 11,
      marginTop: 4,
      textTransform: 'capitalize',
    },
    ingredients: {
      color: '#85858D',
      fontSize: 11,
      marginTop: 4,
    },
    mealProtein: {
      color: '#FFFFFF',
      fontSize: 11,
      fontWeight: '700',
    },
    deleteButton: {
      alignSelf: 'flex-end',
      paddingVertical: 12,
      paddingHorizontal: 5,
    },
    deleteText: {
      color: '#FF7777',
      fontSize: 12,
      fontWeight: '700',
    },
    emptyCard: {
      backgroundColor: '#242429',
      borderRadius: 18,
      padding: 20,
      borderWidth: 1,
      borderColor: '#35353A',
    },
    emptyTitle: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '700',
    },
    emptyText: {
      color: '#99999F',
      fontSize: 13,
      lineHeight: 20,
      marginTop: 8,
    },
    emptyButton: {
      backgroundColor: '#FFFFFF',
      padding: 14,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 16,
    },
    emptyButtonText: {
      color: '#151515',
      fontWeight: '800',
    },
    historyTitle: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '700',
      marginTop: 15,
      marginBottom: 12,
    },
    modal: {
      flex: 1,
      backgroundColor: '#111114',
    },
    modalContent: {
      padding: 20,
      paddingTop: 55,
      paddingBottom: 45,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20,
    },
    modalTitle: {
      color: '#FFFFFF',
      fontSize: 22,
      fontWeight: '800',
      flex: 1,
    },
    closeText: {
      color: '#FFFFFF',
      fontSize: 28,
      paddingHorizontal: 8,
    },
    sectionLabel: {
      color: '#FFFFFF',
      fontSize: 15,
      fontWeight: '800',
      marginTop: 23,
      marginBottom: 10,
    },
    label: {
      color: '#E5E5E7',
      fontSize: 12,
      fontWeight: '700',
      marginTop: 14,
      marginBottom: 7,
    },
    inputGroup: {
      flex: 1,
      marginBottom: 3,
    },
    input: {
      backgroundColor: '#1C1C20',
      color: '#FFFFFF',
      borderWidth: 1,
      borderColor: '#35353A',
      borderRadius: 12,
      padding: 13,
      fontSize: 14,
    },
    twoColumns: {
      flexDirection: 'row',
      gap: 10,
    },
    options: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    chip: {
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 10,
      backgroundColor: '#242429',
      borderWidth: 1,
      borderColor: '#414147',
    },
    chipActive: {
      backgroundColor: '#FFFFFF',
      borderColor: '#FFFFFF',
    },
    chipText: {
      color: '#D0D0D4',
      fontSize: 11,
      fontWeight: '600',
    },
    chipTextActive: {
      color: '#151515',
    },
    helper: {
      color: '#85858D',
      fontSize: 11,
      marginTop: 5,
    },
    submitButton: {
      backgroundColor: '#FFFFFF',
      borderRadius: 14,
      padding: 16,
      alignItems: 'center',
      marginTop: 26,
    },
    submitText: {
      color: '#151515',
      fontSize: 14,
      fontWeight: '800',
    },
    disclaimer: {
      color: '#85858D',
      fontSize: 11,
      textAlign: 'center',
      lineHeight: 17,
      marginTop: 17,
    },
  });
}
