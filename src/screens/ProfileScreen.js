import { View, Text, Button, StyleSheet } from "react-native";
import { useAuth } from "../context/AuthContext";

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Профил на играча</Text>
      <Text style={styles.info}>Име: {user?.name || "—"}</Text>
      <Text style={styles.info}>Имейл: {user?.email || "—"}</Text>
      <View style={styles.buttonWrap}>
        <Button title="Изход от акаунта" onPress={logout} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 16 },
  info: { fontSize: 16, marginBottom: 8 },
  buttonWrap: { marginTop: 20, width: "70%" },
});
