import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  ScrollView,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Props = NativeStackScreenProps<RootStackParamList, "Categories">;

const categories = ["World Cups", "Records", "Matches", "Players"];

export default function CategoryScreen({ navigation }: Props) {
  const [username, setUsername] = useState("");

  // load username from storage
  useEffect(() => {
    (async () => {
      const savedUser = await AsyncStorage.getItem("username");
      if (savedUser) setUsername(savedUser);
    })();
  }, []);

  return (
    <ImageBackground
      source={require("../img/3.jpg")}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.title}>🏆 Select a Category</Text>
          <Text style={styles.subtitle}>
            Choose your favorite cricket topic to start the quiz
          </Text>

          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={styles.button}
              onPress={() =>
                navigation.navigate("Quiz", {
                  username, //add username
                  category: cat,
                })
              }
            >
              <Text style={styles.buttonText}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    opacity: 0.9
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 33,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 10,
    marginTop: -100,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#ddd",
    marginBottom: 30,
    marginTop: 15,
    textAlign: "center",
  },
  button: {
    width: "80%",
    paddingVertical: 14,
    backgroundColor: "#1abc9c",
    borderRadius: 10,
    marginVertical: 8,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
});
