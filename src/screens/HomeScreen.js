import { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";

const MENU_WIDTH = Dimensions.get("window").width * 0.72;

export default function HomeScreen() {
  const { user, logout, setOpenDrawerFn } = useAuth();
  const [menuVisible, setMenuVisible] = useState(false);
  const [imageError, setImageError] = useState(false);
  const slideAnim = useRef(new Animated.Value(MENU_WIDTH)).current;

  useEffect(() => {
    setImageError(false);
  }, [user?.photoUrl]);

  const openMenu = useCallback(() => {
    setMenuVisible(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 240,
      useNativeDriver: true,
    }).start();
  }, [slideAnim]);

  useEffect(() => {
    setOpenDrawerFn(() => openMenu);
    return () => setOpenDrawerFn(null);
  }, [openMenu, setOpenDrawerFn]);

  const closeMenu = (callback) => {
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

  return (
    <View style={styles.container}>
      <Text style={styles.welcomeText}>Welcome, {displayName}!</Text>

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
  container: { flex: 1, padding: 20, backgroundColor: "#f8fafc" },
  welcomeText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 20,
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
