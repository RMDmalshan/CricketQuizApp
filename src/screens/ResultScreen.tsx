import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Alert,
  StyleSheet,
  TouchableOpacity,
  Image,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation";
import { db } from "../firebase/config";
import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
} from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import * as ImagePicker from "expo-image-picker";

type Props = NativeStackScreenProps<RootStackParamList, "Result">;

type Leader = {
  id?: string;
  username: string;
  country: string;
  score: number;
  category: string;
};

export default function ResultScreen({ route, navigation }: Props) {
  const { username, score, category } = route.params;
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [isOffline, setIsOffline] = useState(false);
  const [savedLocally, setSavedLocally] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);

  // Detect network state
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsOffline(!state.isConnected);
    });
    return () => unsubscribe();
  }, []);

  // Save score and load leaderboard
  useEffect(() => {
    (async () => {
      const country = (await AsyncStorage.getItem("country")) || "-";

      try {
        if (isOffline) {
          // Save locally for later sync
          await AsyncStorage.setItem(
            `offline_${username}_${category}`,
            JSON.stringify({
              username,
              category,
              score,
              country,
              timestamp: Date.now(),
            })
          );
          setSavedLocally(true);
        } else {
          // Save to Firestore with composite key
          const leaderboardDocRef = doc(db, "leaderboard", `${username}_${category}`);
          const existingDoc = await getDoc(leaderboardDocRef);

          if (!existingDoc.exists() || (existingDoc.data()?.score ?? 0) < score) {
            await setDoc(leaderboardDocRef, {
              username,
              category,
              score,
              country,
              timestamp: serverTimestamp(),
            });
          }
          setSavedLocally(false);
        }
      } catch (err) {
        console.warn("Error saving score:", err);
      }

      // Load top 10 leaderboard
      try {
        const q = query(collection(db, "leaderboard"), orderBy("score", "desc"), limit(10));
        const snap = await getDocs(q);
        const arr: Leader[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as any),
        }));
        setLeaders(arr);
      } catch (err) {
        console.warn("Error loading leaderboard:", err);
      }
    })();
  }, [username, score, category, isOffline]);

  // Capture photo
  async function handleCapturePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission Denied", "Camera permission is required to take a photo.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled) {
      setPhoto(result.assets[0].uri);
    }
  }

  // Logout
  async function handleLogout() {
    await AsyncStorage.removeItem("username");
    await AsyncStorage.removeItem("country");
    Alert.alert("Logged out", "You have been logged out.");
    navigation.reset({
      index: 0,
      routes: [{ name: "Welcome" }],
    });
  }

  return (
    <View style={styles.container}>
      {savedLocally && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineBannerText}>
            📥 Saved locally, will sync later when you are back online
          </Text>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.congrats}>🎉 Congratulations, {username}!</Text>
        <Text style={styles.scoreText}>Your Score: {score} / 10</Text>
        <Text style={styles.feedback}>
          {score >= 7
            ? "🌟 Excellent performance!"
            : score >= 4
            ? "👍 Good attempt — keep improving!"
            : "💪 Keep practicing, you’ll get better!"}
        </Text>

        {/* Capture Button */}
        <TouchableOpacity style={styles.captureButton} onPress={handleCapturePhoto}>
          <Text style={styles.captureButtonText}>📸 Capture Celebration Photo</Text>
        </TouchableOpacity>

        {/* Show captured photo */}
        {photo && (
          <Image
            source={{ uri: photo }}
            style={styles.capturedImage}
          />
        )}
      </View>

      <Text style={styles.sectionTitle}>🏆 Top 10 Leaders</Text>

      <View style={styles.tableHeader}>
        <Text style={[styles.cell, styles.headerCell]}>Username</Text>
        <Text style={[styles.cell, styles.headerCell]}>Country</Text>
        <Text style={[styles.cell, styles.headerCell]}>Score</Text>
      </View>

      <FlatList
        data={leaders}
        keyExtractor={(item) => item.id || Math.random().toString()}
        renderItem={({ item, index }) => (
          <View
            style={[
              styles.tableRow,
              { backgroundColor: index % 2 === 0 ? "#ecf0f1" : "#fff" },
            ]}
          >
            <Text style={styles.cell}>{item.username}</Text>
            <Text style={styles.cell}>{item.country}</Text>
            <Text style={styles.cell}>{item.score}/10</Text>
          </View>
        )}
        style={{ flexGrow: 0 }}
      />

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#f9f9f9", flexGrow: 1 },
  offlineBanner: {
    backgroundColor: "#f39c12",
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  offlineBannerText: { color: "#fff", fontWeight: "600", textAlign: "center" },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 4,
    alignItems: "center",
  },
  congrats: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 10,
    color: "#2c3e50",
  },
  scoreText: {
    fontSize: 18,
    textAlign: "center",
    fontWeight: "600",
    marginBottom: 8,
    color: "#27ae60",
  },
  feedback: {
    fontSize: 16,
    textAlign: "center",
    color: "#7f8c8d",
    marginBottom: 12,
  },
  captureButton: {
    backgroundColor: "#3498db",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginTop: 8,
  },
  captureButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  capturedImage: {
    width: 200,
    height: 150,
    marginTop: 12,
    borderRadius: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 12,
    color: "#34495e",
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 2,
    borderColor: "#bdc3c7",
    paddingBottom: 6,
    marginBottom: 6,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: "#ecf0f1",
  },
  cell: {
    flex: 1,
    textAlign: "center",
    fontSize: 15,
    color: "#2c3e50",
  },
  headerCell: {
    fontWeight: "700",
    fontSize: 16,
    color: "#2980b9",
  },
  logoutButton: {
    backgroundColor: "#e74c3c",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 24,
  },
  logoutText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
});


