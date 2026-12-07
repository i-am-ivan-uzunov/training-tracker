import { ActivityIndicator, TouchableOpacity, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import LogInScreen from "../screens/LogInScreen";
import RegisterScreen from "../screens/RegisterScreen";
import HomeScreen from "../screens/HomeScreen";
import WorkoutDetailsScreen from "../screens/WorkoutDetailsScreen";
import WorkoutFormScreen from "../screens/WorkoutFormScreen";
import StatisticsScreen from "../screens/StatisticsScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { user, initializing, openDrawerFn } = useAuth();

  if (initializing) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#f8fafc",
        }}
      >
        <ActivityIndicator size="large" color="#111827" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? (
        <Stack.Navigator>
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{
              title: "Training Tracker",
              headerRight: () => (
                <TouchableOpacity
                  onPress={() => openDrawerFn && openDrawerFn()}
                  style={{ paddingHorizontal: 4, paddingVertical: 2 }}
                  activeOpacity={0.7}
                >
                  <Ionicons name="menu" size={26} color="#111827" />
                </TouchableOpacity>
              ),
            }}
          />
          <Stack.Screen
            name="WorkoutDetails"
            component={WorkoutDetailsScreen}
            options={{ title: "Workout Details" }}
          />
          <Stack.Screen
            name="WorkoutForm"
            component={WorkoutFormScreen}
            options={({ route }) => ({
              title: route?.params?.workout ? "Edit Workout" : "Add Workout",
            })}
          />
          <Stack.Screen
            name="Statistics"
            component={StatisticsScreen}
            options={{ title: "Statistics" }}
          />
        </Stack.Navigator>
      ) : (
        <Stack.Navigator>
          <Stack.Screen
            name="LogIn"
            component={LogInScreen}
            options={{ title: "Log In" }}
          />
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ title: "Register" }}
          />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}
