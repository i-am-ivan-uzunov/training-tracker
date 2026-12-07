import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { deleteWorkout } from "../services/workoutsApi";

export default function WorkoutDetailsScreen({ route, navigation }) {
  const { user, accessToken } = useAuth();
  const [workout, setWorkout] = useState(route?.params?.workout || null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (route?.params?.workout) {
      setWorkout(route.params.workout);
    }
  }, [route?.params?.workout]);

  if (!workout) {
    return (
      <View style={styles.centerBox}>
        <Text style={styles.emptyText}>Workout not found.</Text>
      </View>
    );
  }

  const performDelete = async () => {
    try {
      setDeleting(true);
      await deleteWorkout(workout.id, user?.id, accessToken);
      navigation.goBack();
    } catch (err) {
      Alert.alert("Error", err?.message || "Failed to delete workout.");
      setDeleting(false);
    }
  };

  const handleDeletePress = () => {
    Alert.alert(
      "Delete Workout",
      "Are you sure you want to delete this workout?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: performDelete },
      ],
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{workout.title}</Text>
          <Text style={styles.badge}>{workout.focus}</Text>
        </View>

        {workout.is_pr ? (
          <View style={styles.prBanner}>
            <Text style={styles.prBannerText}>Personal Record (PR)</Text>
          </View>
        ) : null}

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Date</Text>
          <Text style={styles.detailValue}>{workout.date}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Duration</Text>
          <Text style={styles.detailValue}>{workout.duration_minutes} min</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Main Exercise</Text>
          <Text style={styles.detailValue}>{workout.main_exercise}</Text>
        </View>

        <View style={[styles.detailRow, styles.lastRow]}>
          <Text style={styles.detailLabel}>Weight</Text>
          <Text style={styles.detailValue}>{workout.weight_kg} kg</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.editButton}
        onPress={() => navigation.navigate("WorkoutForm", { workout })}
        disabled={deleting}
        activeOpacity={0.8}
      >
        <Text style={styles.editButtonText}>Edit Workout</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.deleteButton, deleting && styles.buttonDisabled]}
        onPress={handleDeletePress}
        disabled={deleting}
        activeOpacity={0.8}
      >
        {deleting ? (
          <ActivityIndicator color="#b91c1c" />
        ) : (
          <Text style={styles.deleteButtonText}>Delete Workout</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  centerBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    color: "#6b7280",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 18,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginBottom: 20,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#111827",
    flex: 1,
    marginRight: 10,
  },
  badge: {
    fontSize: 12,
    fontWeight: "700",
    color: "#111827",
    backgroundColor: "#e5e7eb",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    overflow: "hidden",
  },
  prBanner: {
    backgroundColor: "#fef3c7",
    borderWidth: 1,
    borderColor: "#f59e0b",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 14,
  },
  prBannerText: {
    color: "#92400e",
    fontSize: 13,
    fontWeight: "700",
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  detailLabel: {
    fontSize: 14,
    color: "#6b7280",
    fontWeight: "500",
  },
  detailValue: {
    fontSize: 15,
    color: "#111827",
    fontWeight: "700",
  },
  editButton: {
    backgroundColor: "#111827",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 12,
  },
  editButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "bold",
  },
  deleteButton: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#b91c1c",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  deleteButtonText: {
    color: "#b91c1c",
    fontSize: 15,
    fontWeight: "bold",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
});
