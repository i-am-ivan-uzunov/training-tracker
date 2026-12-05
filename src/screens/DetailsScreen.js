import { View, Text, Button, StyleSheet } from "react-native";

export default function DetailsScreen({ route, navigation }) {
  const { item } = route.params || {};

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{item?.title || "Няма избрана сесия"}</Text>
      <Text style={styles.subtitle}>{item?.focus || ""}</Text>
      <Button title="Назад" onPress={() => navigation.goBack()} />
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
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 8 },
  subtitle: { fontSize: 16, marginBottom: 20 },
});
