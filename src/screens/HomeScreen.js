import { View, Text, Button, StyleSheet } from "react-native";

export default function HomeScreen({ navigation }) {
  const sampleItem = {
    id: "1",
    title: "Сутрешна тренировка",
    focus: "Скорост и издръжливост",
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Списък със сесии</Text>
      <Button
        title="Отвори детайли за сесия #1"
        onPress={() => navigation.navigate("Details", { item: sampleItem })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 16 },
});
