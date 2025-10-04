import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  Alert,
  ActivityIndicator,
  Image,
  StyleSheet,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { collection, addDoc, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase/config";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation";
import * as Location from "expo-location";

type Props = NativeStackScreenProps<RootStackParamList, "Welcome">;

export default function WelcomeScreen({ navigation }: Props) {
  const [username, setUsername] = useState("");
  const [country, setCountry] = useState("");
  const [loadingLocation, setLoadingLocation] = useState(false);

  // clear saved user data when app starts
  useEffect(() => {
    (async () => {
      await AsyncStorage.removeItem("username");
      await AsyncStorage.removeItem("country");
      setUsername("");
      setCountry("");
    })();
  }, []);

  async function detectCountry() {
    setLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission denied", "Cannot access location");
        setLoadingLocation(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      const geocode = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      if (geocode.length > 0 && geocode[0].country) {
        setCountry(geocode[0].country);
      } else {
        Alert.alert("Error", "Could not detect country");
      }
    } catch (err) {
      console.warn("Location error:", err);
      Alert.alert("Error", "Could not fetch location");
    } finally {
      setLoadingLocation(false);
    }
  }

  async function handleStart() {
    const name = username.trim();
    const ctry = country.trim();

    if (!name || !ctry) {
      Alert.alert("Please enter username and country");
      return;
    }

    try {
      // check if username already exists
      const q = query(collection(db, "users"), where("username", "==", name));
      const snap = await getDocs(q);

      if (!snap.empty) {
        Alert.alert("Username already taken", "Please type another one");
        return;
      }

      // save locally
      await AsyncStorage.setItem("username", name);
      await AsyncStorage.setItem("country", ctry);

      // save to Firestore
      await addDoc(collection(db, "users"), {
        username: name,
        country: ctry,
        createdAt: new Date(),
      });

      navigation.replace("Categories");
    } catch (err) {
      console.warn("Error saving user:", err);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/*Banner Image */}
      <Image
        source={require("../img/cricket-logo.png.png")} // put your image inside assets folder
        style={styles.banner}
        resizeMode="contain"
      />

      {/* App Title */}
      <Text style={styles.title}>🏏 Cricket Quiz</Text>
      <Text style={styles.subtitle}>Test your cricket knowledge!</Text>

      {/* Username */}
      <TextInput
        value={username}
        onChangeText={setUsername}
        placeholder="Enter Username"
        style={styles.input}
      />

      {/* Country */}
      <TextInput
        value={country}
        onChangeText={setCountry}
        placeholder="Enter Country"
        style={styles.input}
      />

      <Button title="Detect My Country (GPS)" onPress={detectCountry} />
      {loadingLocation && <ActivityIndicator style={{ marginTop: 10 }} />}

      <View style={{ marginTop: 20 }}>
        <Button title="Start Quiz" onPress={handleStart} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f0f8ff", // 🔹 background color
  },
  banner: {
    width: "100%",
    height: 200,
    marginBottom: 20,
    marginTop: -150,
    
  },
  title: {
    fontSize: 33,
    fontWeight: "bold",
    marginBottom: 4,
    color: "#2c3e50",
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 20,
    color: "#34495e",
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    backgroundColor: "#fff",
  },
});




