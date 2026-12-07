import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import { fetchWorkouts } from "../services/workoutsApi";

export default function StatisticsScreen() {
  const { user, accessToken } = useAuth();
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadStats = useCallback(
    async ({ isRefresh = false, silent = false } = {}) => {
      if (!user?.id) {
        setWorkouts([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else if (!silent) {
          setLoading(true);
        }
        setError("");
        const data = await fetchWorkouts(user.id, accessToken);
        setWorkouts(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err?.message || "Failed to load statistics.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user?.id, accessToken],
  );

  useFocusEffect(
    useCallback(() => {
      loadStats({ silent: workouts.length > 0 });
    }, [loadStats, workouts.length]),
  );

  const stats = useMemo(() => {
    const totalWorkouts = workouts.length;
    const totalMinutes = workouts.reduce(
      (sum, item) => sum + (Number(item?.duration_minutes) || 0),
      0,
    );
    const totalPrs = workouts.filter((item) => Boolean(item?.is_pr)).length;
    const maxWeight = workouts.reduce((max, item) => {
      const w = Number(item?.weight_kg) || 0;
      return w > max ? w : max;
    }, 0);

    const byFocusMap = {};
    for (const item of workouts) {
      const key = (item?.focus || "Other").trim() || "Other";
      if (!byFocusMap[key]) {
        byFocusMap[key] = { focus: key, count: 0, minutes: 0 };
      }
      byFocusMap[key].count += 1;
      byFocusMap[key].minutes += Number(item?.duration_minutes) || 0;
    }

    const byFocus = Object.values(byFocusMap).sort((a, b) => b.count - a.count);

    return {
      totalWorkouts,
      totalMinutes,
      totalPrs,
      maxWeight,
      byFocus,
    };
  }, [workouts]);

  if (loading) {
    return (
      <View style={styles.centerBox}>
        <ActivityIndicator size="large" color="#111827" />
        <Text style={styles.statusText}>Calculating statistics...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerBox}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => loadStats()}
          activeOpacity={0.8}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => loadStats({ isRefresh: true })}
          tintColor="#111827"
        />
      }
    >
      <Text style={styles.heading}>Training Overview</Text>
      <Text style={styles.subheading}>
        Summary calculated from your logged gym sessions
      </Text>

      <View style={styles.grid}>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{stats.totalWorkouts}</Text>
          <Text style={styles.metricLabel}>Total Workouts</Text>
        </View>

        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{stats.totalMinutes}</Text>
          <Text style={styles.metricLabel}>Total Minutes</Text>
        </View>

        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{stats.totalPrs}</Text>
          <Text style={styles.metricLabel}>Personal Records</Text>
        </View>

        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{stats.maxWeight} kg</Text>
          <Text style={styles.metricLabel}>Top Weight</Text>
        </View>
      </View>

      <Text style={styles.sectionHeading}>Breakdown by Focus</Text>

      {stats.byFocus.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>
            No workouts recorded yet. Add a workout to see focus stats.
          </Text>
        </View>
      ) : (
        stats.byFocus.map((row) => (
          <View key={row.focus} style={styles.focusRowCard}>
            <View>
              <Text style={styles.focusName}>{row.focus}</Text>
              <Text style={styles.focusMeta}>{row.minutes} min total</Text>
            </View>
            <Text style={styles.focusCountBadge}>
              {row.count} {row.count === 1 ? "session" : "sessions"}
            </Text>
          </View>
        ))
      )}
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
  statusText: {
    marginTop: 10,
    fontSize: 15,
    color: "#6b7280",
  },
  errorText: {
    fontSize: 15,
    color: "#b91c1c",
    textAlign: "center",
    marginBottom: 14,
  },
  retryButton: {
    backgroundColor: "#111827",
    paddingVertical: 11,
    paddingHorizontal: 22,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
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
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 22,
  },
  metricCard: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  metricValue: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6b7280",
  },
  sectionHeading: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
  },
  focusRowCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginBottom: 10,
  },
  focusName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  focusMeta: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 2,
  },
  focusCountBadge: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111827",
    backgroundColor: "#e5e7eb",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    overflow: "hidden",
  },
  emptyCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 18,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  emptyText: {
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
  },
});
