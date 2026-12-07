import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  FlatList,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import { fetchWorkouts } from "../services/workoutsApi";

const MENU_WIDTH = Dimensions.get("window").width * 0.72;
const DEFAULT_FOCUS_TYPES = [
  "Strength",
  "Hypertrophy",
  "Conditioning",
  "Mobility",
];

const getSortableDateValue = (dateStr) => {
  if (!dateStr || typeof dateStr !== "string") return 0;
  const trimmed = dateStr.trim();

  if (trimmed.includes("/")) {
    const parts = trimmed.split("/");
    if (parts.length === 3) {
      const day = Number(parts[0]);
      const month = Number(parts[1]);
      const year = Number(parts[2]);
      if (
        Number.isInteger(day) &&
        Number.isInteger(month) &&
        Number.isInteger(year)
      ) {
        return year * 10000 + month * 100 + day;
      }
    }
  }

  if (trimmed.includes("-")) {
    const parts = trimmed.split("-");
    if (parts.length === 3) {
      const year = Number(parts[0]);
      const month = Number(parts[1]);
      const day = Number(parts[2]);
      if (
        Number.isInteger(day) &&
        Number.isInteger(month) &&
        Number.isInteger(year)
      ) {
        return year * 10000 + month * 100 + day;
      }
    }
  }

  return 0;
};

const sortByNewest = (list) =>
  [...list].sort((a, b) => {
    const dateValA = getSortableDateValue(a?.date);
    const dateValB = getSortableDateValue(b?.date);
    if (dateValA !== dateValB) {
      return dateValB - dateValA;
    }
    return Number(b?.id || 0) - Number(a?.id || 0);
  });

export default function HomeScreen({ navigation }) {
  const { user, accessToken, logout, updateProfile, setOpenDrawerFn } =
    useAuth();
  const [menuVisible, setMenuVisible] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [photoInput, setPhotoInput] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const slideAnim = useRef(new Animated.Value(MENU_WIDTH)).current;

  const [workouts, setWorkouts] = useState([]);
  const [selectedFocus, setSelectedFocus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadWorkouts = useCallback(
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
        setError(err?.message || "Failed to load workouts.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user?.id, accessToken],
  );

  useFocusEffect(
    useCallback(() => {
      loadWorkouts({ silent: workouts.length > 0 });
    }, [loadWorkouts, workouts.length]),
  );

  useEffect(() => {
    setImageError(false);
  }, [user?.photoUrl]);

  const focusFilters = useMemo(() => {
    const extraTypes = Array.from(
      new Set(
        workouts
          .map((item) => (item?.focus || "").trim())
          .filter((type) => type && !DEFAULT_FOCUS_TYPES.includes(type)),
      ),
    );
    return ["All", ...DEFAULT_FOCUS_TYPES, ...extraTypes];
  }, [workouts]);

  const groupedSections = useMemo(() => {
    const orderedTypes = focusFilters.filter((type) => type !== "All");
    const targetTypes =
      selectedFocus === "All" ? orderedTypes : [selectedFocus];

    return targetTypes
      .map((type) => {
        const items = sortByNewest(
          workouts.filter((item) => (item?.focus || "Other").trim() === type),
        );
        return {
          focus: type,
          data: items,
        };
      })
      .filter((section) => section.data.length > 0);
  }, [focusFilters, selectedFocus, workouts]);

  const openMenu = useCallback(() => {
    setEditingProfile(false);
    setNameInput(user?.name || "");
    setPhotoInput(user?.photoUrl || "");
    setMenuVisible(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 240,
      useNativeDriver: true,
    }).start();
  }, [slideAnim, user?.name, user?.photoUrl]);

  useEffect(() => {
    setOpenDrawerFn(() => openMenu);
    return () => setOpenDrawerFn(null);
  }, [openMenu, setOpenDrawerFn]);

  const closeMenu = (callback) => {
    setEditingProfile(false);
    Animated.timing(slideAnim, {
      toValue: MENU_WIDTH,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setMenuVisible(false);
      if (callback) {
        callback();
      }
    });
  };

  const handleStartEditProfile = () => {
    setNameInput(user?.name || "");
    setPhotoInput(user?.photoUrl || "");
    setEditingProfile(true);
  };

  const handleSaveProfile = async () => {
    if (!nameInput.trim()) {
      Alert.alert("Error", "Please enter a valid name.");
      return;
    }
    try {
      setSavingProfile(true);
      setImageError(false);
      await updateProfile({
        name: nameInput.trim(),
        photoUrl: photoInput.trim(),
      });
      setEditingProfile(false);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogOut = () => {
    closeMenu(() => {
      logout();
    });
  };

  const displayName = user?.name || "Athlete";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const showPhoto = Boolean(user?.photoUrl) && !imageError;

  const renderWorkoutCard = (item) => (
    <TouchableOpacity
      key={String(item.id)}
      style={styles.workoutCard}
      onPress={() => navigation.navigate("WorkoutDetails", { workout: item })}
      activeOpacity={0.75}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.workoutTitle}>{item.title}</Text>
        <Text style={styles.focusBadge}>{item.focus}</Text>
      </View>

      <Text style={styles.workoutMeta}>
        {item.date} • {item.duration_minutes} min
      </Text>

      <Text style={styles.workoutExercise}>
        {item.main_exercise} — {item.weight_kg} kg
      </Text>

      {item.is_pr ? (
        <Text style={styles.prText}>Personal Record (PR)</Text>
      ) : null}
    </TouchableOpacity>
  );

  const renderSection = ({ item: section }) => (
    <View style={styles.sectionBlock}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{section.focus}</Text>
        <Text style={styles.sectionCount}>{section.data.length}</Text>
      </View>
      {section.data.map(renderWorkoutCard)}
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.welcomeText}>Welcome, {displayName}!</Text>

      <View style={styles.topActionsRow}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate("WorkoutForm")}
          activeOpacity={0.8}
        >
          <Text style={styles.addButtonText}>+ Add Workout</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.statsButton}
          onPress={() => navigation.navigate("Statistics")}
          activeOpacity={0.8}
        >
          <Text style={styles.statsButtonText}>Statistics</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterBar}
        contentContainerStyle={styles.filterBarContent}
      >
        {focusFilters.map((type) => {
          const isActive = selectedFocus === type;
          return (
            <TouchableOpacity
              key={type}
              style={[styles.filterChip, isActive && styles.filterChipActive]}
              onPress={() => setSelectedFocus(type)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.filterChipText,
                  isActive && styles.filterChipTextActive,
                ]}
              >
                {type}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#111827" />
          <Text style={styles.statusText}>Loading workouts...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerBox}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => loadWorkouts()}
            activeOpacity={0.8}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={groupedSections}
          keyExtractor={(section) => section.focus}
          renderItem={renderSection}
          contentContainerStyle={
            groupedSections.length === 0
              ? styles.emptyListContainer
              : styles.listContent
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadWorkouts({ isRefresh: true })}
              tintColor="#111827"
            />
          }
          ListEmptyComponent={
            <View style={styles.centerBox}>
              <Text style={styles.emptyTitle}>
                {selectedFocus === "All"
                  ? "No workouts yet"
                  : `No ${selectedFocus} workouts yet`}
              </Text>
              <Text style={styles.statusText}>
                Pull down to refresh or add a new training session.
              </Text>
            </View>
          }
        />
      )}

      <Modal
        visible={menuVisible}
        transparent
        animationType="none"
        onRequestClose={() => closeMenu()}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={styles.backdrop} onPress={() => closeMenu()} />

          <Animated.View
            style={[styles.drawer, { transform: [{ translateX: slideAnim }] }]}
          >
            <View style={styles.drawerHeader}>
              <Text style={styles.drawerTitle}>Menu</Text>
              <TouchableOpacity onPress={() => closeMenu()} activeOpacity={0.7}>
                <Ionicons name="close" size={26} color="#111827" />
              </TouchableOpacity>
            </View>

            <View style={styles.userInfo}>
              {showPhoto ? (
                <Image
                  source={{ uri: user.photoUrl }}
                  style={styles.avatar}
                  onError={() => setImageError(true)}
                />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarFallbackText}>
                    {initials || "A"}
                  </Text>
                </View>
              )}
              <Text style={styles.userName}>{displayName}</Text>
              <Text style={styles.userEmail}>{user?.email || ""}</Text>

              {editingProfile ? (
                <View style={styles.editBox}>
                  <Text style={styles.fieldMiniLabel}>Name</Text>
                  <TextInput
                    style={styles.nameInput}
                    placeholder="Your name"
                    value={nameInput}
                    onChangeText={setNameInput}
                  />

                  <Text style={styles.fieldMiniLabel}>Profile Photo URL</Text>
                  <TextInput
                    style={styles.nameInput}
                    placeholder="https://example.com/photo.jpg"
                    value={photoInput}
                    onChangeText={setPhotoInput}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />

                  <View style={styles.editActions}>
                    <TouchableOpacity
                      style={[
                        styles.saveButton,
                        savingProfile && styles.buttonDisabled,
                      ]}
                      onPress={handleSaveProfile}
                      disabled={savingProfile}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.saveButtonText}>
                        {savingProfile ? "Saving..." : "Save"}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={() => setEditingProfile(false)}
                      disabled={savingProfile}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.changeNameButton}
                  onPress={handleStartEditProfile}
                  activeOpacity={0.8}
                >
                  <Text style={styles.changeNameButtonText}>Edit Profile</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.drawerFooter}>
              <TouchableOpacity
                style={styles.logoutButton}
                onPress={handleLogOut}
                activeOpacity={0.8}
              >
                <Text style={styles.logoutButtonText}>Log Out</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
    paddingHorizontal: 20,
    backgroundColor: "#f8fafc",
  },
  welcomeText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 12,
  },
  topActionsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  addButton: {
    flex: 1.4,
    backgroundColor: "#111827",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  addButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "bold",
  },
  statsButton: {
    flex: 1,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#111827",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  statsButtonText: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "bold",
  },
  filterBar: {
    maxHeight: 42,
    marginBottom: 12,
  },
  filterBarContent: {
    alignItems: "center",
    gap: 8,
    paddingRight: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  filterChipActive: {
    backgroundColor: "#111827",
    borderColor: "#111827",
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  filterChipTextActive: {
    color: "#fff",
  },
  centerBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  statusText: {
    marginTop: 10,
    fontSize: 15,
    color: "#6b7280",
    textAlign: "center",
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
  listContent: {
    paddingBottom: 24,
  },
  emptyListContainer: {
    flexGrow: 1,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  sectionBlock: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  sectionCount: {
    fontSize: 12,
    fontWeight: "700",
    color: "#374151",
    backgroundColor: "#e5e7eb",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: "hidden",
  },
  workoutCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  workoutTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
    flex: 1,
    marginRight: 8,
  },
  focusBadge: {
    fontSize: 12,
    fontWeight: "700",
    color: "#111827",
    backgroundColor: "#e5e7eb",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: "hidden",
  },
  workoutMeta: {
    fontSize: 13,
    color: "#6b7280",
    marginBottom: 6,
  },
  workoutExercise: {
    fontSize: 15,
    fontWeight: "600",
    color: "#374151",
  },
  prText: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: "700",
    color: "#111827",
  },
  modalOverlay: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.35)",
  },
  drawer: {
    width: MENU_WIDTH,
    height: "100%",
    backgroundColor: "#fff",
    paddingTop: 54,
    paddingHorizontal: 20,
    paddingBottom: 32,
    justifyContent: "space-between",
    elevation: 8,
  },
  drawerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  drawerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827",
  },
  userInfo: {
    marginTop: 24,
    flex: 1,
    alignItems: "center",
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    marginBottom: 12,
    backgroundColor: "#e5e7eb",
  },
  avatarFallback: {
    width: 84,
    height: 84,
    borderRadius: 42,
    marginBottom: 12,
    backgroundColor: "#111827",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarFallbackText: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "bold",
  },
  userName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
    textAlign: "center",
  },
  userEmail: {
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
    marginBottom: 16,
  },
  changeNameButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#111827",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
  },
  changeNameButtonText: {
    color: "#111827",
    fontSize: 14,
    fontWeight: "600",
  },
  editBox: {
    width: "100%",
    marginTop: 4,
  },
  fieldMiniLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 4,
  },
  nameInput: {
    borderWidth: 1,
    borderColor: "#bbb",
    borderRadius: 8,
    padding: 10,
    backgroundColor: "#fff",
    marginBottom: 10,
  },
  editActions: {
    flexDirection: "row",
    gap: 8,
  },
  saveButton: {
    flex: 1,
    backgroundColor: "#111827",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  cancelButton: {
    flex: 1,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#111827",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#111827",
    fontSize: 14,
    fontWeight: "600",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  drawerFooter: {
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    paddingTop: 16,
  },
  logoutButton: {
    backgroundColor: "#111827",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  logoutButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "bold",
  },
});
