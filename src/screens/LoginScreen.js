import { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet, Alert } from "react-native";
import { useAuth } from "../context/AuthContext";

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Грешка", "Моля, въведи имейл и парола.");
      return;
    }

    try {
      setSubmitting(true);
      await login(email, password);
    } catch (e) {
      Alert.alert("Грешка при вход", "Неуспешен вход.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Вход в системата</Text>
      <TextInput
        style={styles.input}
        placeholder="Имейл"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Парола"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <View style={styles.buttonWrap}>
        <Button
          title={submitting ? "Влизане..." : "Вход"}
          onPress={handleLogin}
          disabled={submitting}
        />
      </View>
      <Button
        title="Създай нов акаунт"
        onPress={() => navigation.navigate("Register")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    backgroundColor: "#fff",
  },
  buttonWrap: { marginBottom: 12 },
});
