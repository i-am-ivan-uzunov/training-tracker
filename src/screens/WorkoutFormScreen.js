import { useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { createWorkout, updateWorkout } from "../services/workoutsApi";

const FOCUS_OPTIONS = ["Strength", "Hypertrophy", "Conditioning", "Mobility"];

const pad2 = (n) => String(n).padStart(2, "0");

const formatDDMMYYYY = (day, month, year) =>
  `${pad2(day)}/${pad2(month)}/${year}`;

const getDaysInMonth = (month, year) => new Date(year, month, 0).getDate();

const parseDateParts = (dateStr) => {
  const now = new Date();
  const fallback = {
    day: now.getDate(),
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  };

  if (!dateStr || typeof dateStr !== "string") {
    return fallback;
  }

  const trimmed = dateStr.trim();

  if (trimmed.includes("/")) {
    const parts = trimmed.split("/");
    if (parts.length === 3) {
      const d = Number(parts[0]);
      const m = Number(parts[1]);
      const y = Number(parts[2]);
      if (
        Number.isInteger(d) &&
        Number.isInteger(m) &&
        Number.isInteger(y) &&
        y >= 1900 &&
        y <= 2100 &&
        m >= 1 &&
        m <= 12
      ) {
        const maxD = getDaysInMonth(m, y);
        return {
          day: Math.min(Math.max(d, 1), maxD),
          month: m,
          year: y,
        };
      }
    }
  }

  if (trimmed.includes("-")) {
    const parts = trimmed.split("-");
    if (parts.length === 3) {
      const y = Number(parts[0]);
      const m = Number(parts[1]);
      const d = Number(parts[2]);
      if (
        Number.isInteger(d) &&
        Number.isInteger(m) &&
        Number.isInteger(y) &&
        y >= 1900 &&
        y <= 2100 &&
        m >= 1 &&
        m <= 12
      ) {
        const maxD = getDaysInMonth(m, y);
        return {
          day: Math.min(Math.max(d, 1), maxD),
          month: m,
          year: y,
        };
      }
    }
  }

  return fallback;
};

export default function WorkoutFormScreen({ route, navigation }) {
  const { user, accessToken } = useAuth();
  const existingWorkout = route?.params?.workout || null;
  const isEditing = Boolean(existingWorkout?.id);
  const scrollRef = useRef(null);

  const initialParts = parseDateParts(existingWorkout?.date);

  const [title, setTitle] = useState(existingWorkout?.title || "");
  const [focus, setFocus] = useState(existingWorkout?.focus || "Strength");
  const [day, setDay] = useState(initialParts.day);
  const [month, setMonth] = useState(initialParts.month);
  const [year, setYear] = useState(initialParts.year);
  const [durationMinutes, setDurationMinutes] = useState(
    existingWorkout?.duration_minutes != null
      ? String(existingWorkout.duration_minutes)
      : "60",
  );
  const [mainExercise, setMainExercise] = useState(
    existingWorkout?.main_exercise || "",
  );
  const [weightKg, setWeightKg] = useState(
    existingWorkout?.weight_kg != null
      ? String(existingWorkout.weight_kg)
      : "0",
  );
  const [isPr, setIsPr] = useState(Boolean(existingWorkout?.is_pr));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const adjustYear = (delta) => {
    const nextYear = Math.min(Math.max(year + delta, 2000), 2100);
    const maxDay = getDaysInMonth(month, nextYear);
    setYear(nextYear);
    if (day > maxDay) {
      setDay(maxDay);
    }
  };

  const adjustMonth = (delta) => {
    let nextMonth = month + delta;
    let nextYear = year;
    if (nextMonth > 12) {
      nextMonth = 1;
      nextYear = Math.min(year + 1, 2100);
    } else if (nextMonth < 1) {
      nextMonth = 12;
      nextYear = Math.max(year - 1, 2000);
    }
    const maxDay = getDaysInMonth(nextMonth, nextYear);
    setYear(nextYear);
    setMonth(nextMonth);
    if (day > maxDay) {
      setDay(maxDay);
    }
  };

  const adjustDay = (delta) => {
    const maxDay = getDaysInMonth(month, year);
    let nextDay = day + delta;
    if (nextDay > maxDay) {
      nextDay = 1;
    } else if (nextDay < 1) {
      nextDay = maxDay;
    }
    setDay(nextDay);
  };

  const setOffsetDays = (offset) => {
    const target = new Date();
    target.setDate(target.getDate() + offset);
    setDay(target.getDate());
    setMonth(target.getMonth() + 1);
    setYear(target.getFullYear());
  };

  const handleSave = async () => {
    const cleanTitle = title.trim();
    const cleanFocus = focus.trim();
    const formattedDate = formatDDMMYYYY(day, month, year);
    const cleanExercise = mainExercise.trim();
    const parsedDuration = Number(durationMinutes);
    const parsedWeight = Number(weightKg);

    if (!cleanTitle || !cleanFocus || !cleanExercise) {
      setError("Please fill in title, focus, and main exercise.");
      return;
    }

    if (!Number.isFinite(parsedDuration) || parsedDuration <= 0) {
      setError("Duration must be a positive number in minutes.");
      return;
    }

    if (!Number.isFinite(parsedWeight) || parsedWeight < 0) {
      setError("Weight must be 0 or a positive number in kg.");
      return;
    }

    const payload = {
      title: cleanTitle,
      focus: cleanFocus,
      date: formattedDate,
      duration_minutes: Math.round(parsedDuration),
      main_exercise: cleanExercise,
      weight_kg: parsedWeight,
      is_pr: isPr,
    };

    try {
      setSaving(true);
      setError("");

      if (isEditing) {
        await updateWorkout(existingWorkout.id, payload, user?.id, accessToken);
        navigation.popToTop();
      } else {
        await createWorkout(payload, user?.id, accessToken);
        navigation.goBack();
      }
    } catch (err) {
      setError(err?.message || "Failed to save workout.");
    } finally {
      setSaving(false);
    }
  };

  const handleWeightFocus = () => {
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 150);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>
          {isEditing ? "Edit Workout" : "New Workout"}
        </Text>
        <Text style={styles.subheading}>
          {isEditing
            ? "Update your session details below"
            : "Log a new training session to Supabase"}
        </Text>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Lower Body Power"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Focus</Text>
        <View style={styles.chipsRow}>
          {FOCUS_OPTIONS.map((option) => {
            const active = focus === option;
            return (
              <TouchableOpacity
                key={option}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setFocus(option)}
                activeOpacity={0.8}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {option}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <TextInput
          style={styles.input}
          placeholder="Or custom focus"
          value={focus}
          onChangeText={setFocus}
        />

        <Text style={styles.label}>Date (DD/MM/YYYY)</Text>
        <View style={styles.dateCard}>
          <View style={styles.dateQuickRow}>
            <Text style={styles.datePreview}>
              Selected: {formatDDMMYYYY(day, month, year)}
            </Text>
            <View style={styles.quickButtonsRow}>
              <TouchableOpacity
                style={styles.quickBtn}
                onPress={() => setOffsetDays(-1)}
                activeOpacity={0.8}
              >
                <Text style={styles.quickBtnText}>Yesterday</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickBtn}
                onPress={() => setOffsetDays(0)}
                activeOpacity={0.8}
              >
                <Text style={styles.quickBtnText}>Today</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.pickersRow}>
            <View style={styles.pickerUnit}>
              <Text style={styles.unitLabel}>Day</Text>
              <View style={styles.stepperRow}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => adjustDay(-1)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.stepBtnText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.unitValue}>{pad2(day)}</Text>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => adjustDay(1)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.stepBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.pickerUnit}>
              <Text style={styles.unitLabel}>Month</Text>
              <View style={styles.stepperRow}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => adjustMonth(-1)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.stepBtnText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.unitValue}>{pad2(month)}</Text>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => adjustMonth(1)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.stepBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.pickerUnit}>
              <Text style={styles.unitLabel}>Year</Text>
              <View style={styles.stepperRow}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => adjustYear(-1)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.stepBtnText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.unitValue}>{year}</Text>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => adjustYear(1)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.stepBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        <Text style={styles.label}>Duration (minutes)</Text>
        <TextInput
          style={styles.input}
          placeholder="60"
          value={durationMinutes}
          onChangeText={setDurationMinutes}
          keyboardType="numeric"
        />

        <Text style={styles.label}>Main Exercise</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Barbell Back Squat"
          value={mainExercise}
          onChangeText={setMainExercise}
        />

        <Text style={styles.label}>Weight (kg)</Text>
        <TextInput
          style={styles.input}
          placeholder="100"
          value={weightKg}
          onChangeText={setWeightKg}
          onFocus={handleWeightFocus}
          keyboardType="decimal-pad"
        />

        <View style={styles.switchRow}>
          <View style={styles.switchTextBox}>
            <Text style={styles.switchTitle}>Personal Record (PR)</Text>
            <Text style={styles.switchSubtitle}>
              Mark this session if you hit a new record
            </Text>
          </View>
          <Switch
            value={isPr}
            onValueChange={setIsPr}
            trackColor={{ false: "#d1d5db", true: "#111827" }}
            thumbColor="#fff"
          />
        </View>

        <TouchableOpacity
          style={[styles.saveButton, saving && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.8}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>
              {isEditing ? "Save Changes" : "Create Workout"}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 120,
  },
  heading: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 4,
  },
  subheading: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 18,
  },
  errorText: {
    color: "#b91c1c",
    backgroundColor: "#fee2e2",
    padding: 10,
    borderRadius: 8,
    marginBottom: 14,
    fontSize: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
    backgroundColor: "#fff",
    fontSize: 15,
    color: "#111827",
    marginBottom: 14,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 10,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#d1d5db",
    backgroundColor: "#fff",
  },
  chipActive: {
    backgroundColor: "#111827",
    borderColor: "#111827",
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  chipTextActive: {
    color: "#fff",
  },
  dateCard: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  dateQuickRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    flexWrap: "wrap",
    gap: 8,
  },
  datePreview: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
  },
  quickButtonsRow: {
    flexDirection: "row",
    gap: 6,
  },
  quickBtn: {
    backgroundColor: "#f3f4f6",
    borderWidth: 1,
    borderColor: "#d1d5db",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  quickBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#111827",
  },
  pickersRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  pickerUnit: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  unitLabel: {
    fontSize: 12,
    color: "#6b7280",
    fontWeight: "600",
    marginBottom: 6,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    paddingHorizontal: 4,
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: "#111827",
    justifyContent: "center",
    alignItems: "center",
  },
  stepBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    lineHeight: 18,
  },
  unitValue: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    padding: 14,
    marginBottom: 20,
  },
  switchTextBox: {
    flex: 1,
    marginRight: 12,
  },
  switchTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
  },
  switchSubtitle: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 2,
  },
  saveButton: {
    backgroundColor: "#111827",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
