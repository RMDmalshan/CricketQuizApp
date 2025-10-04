import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { collection, getDocs, query, where } from "firebase/firestore";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  ActivityIndicator,
} from "react-native";
import * as Speech from "expo-speech"; //import expo-speech
import QuestionCard from "../components/QuestionCard";
import Timer from "../components/Timer";
import { db } from "../firebase/config";
import { RootStackParamList } from "../navigation";
import { Question } from "../types";
import { shuffle } from "../utils/helpers";

type Props = NativeStackScreenProps<RootStackParamList, "Quiz">;

export default function QuizScreen({ route, navigation }: Props) {
  const { category, username } = route.params;
  const [questions, setQuestions] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [timerResetSignal, setTimerResetSignal] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const q = query(
          collection(db, "questions"),
          where("category", "==", category)
        );
        const snap = await getDocs(q);
        const arr: Question[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as any),
        }));

        if (!arr.length) {
          // fallback
          const fallback: Question[] = [
            {
              category,
              question: "Sample: Which country won the 2019 Cricket World Cup?",
              options: ["England", "New Zealand", "Australia", "India"],
              correct: "England",
            },
            {
              category,
              question:
                "Sample: The highest Test score by a player (single innings) belongs to?",
              options: [
                "Brian Lara",
                "Don Bradman",
                "Matthew Hayden",
                "Sri Lankan Player",
              ],
              correct: "Brian Lara",
            },
          ];
          setQuestions(shuffle(fallback).slice(0, 10));
        } else {
          setQuestions(shuffle(arr).slice(0, 10));
        }
      } catch (err) {
        console.warn("Error fetching questions", err);
      }
    })();
  }, [category]);

  const nextQuestion = useCallback(() => {
    setSelected(null);
    setTimerResetSignal((s) => s + 1);
    if (current + 1 < questions.length) {
      setCurrent((c) => c + 1);
    } else {
      navigation.replace("Result", { username, score, category });
    }
  }, [current, questions.length, navigation, score, username, category]);

  function handleSelect(option: string) {
    setSelected(option);
    if (questions[current].correct === option) {
      setScore((s) => s + 1);
    }
    setTimeout(() => nextQuestion(), 600);
  }

  function onTimeout() {
    Alert.alert(
      "Timeout",
      "Time's up! Press 'Try Again' to restart this quiz.",
      [
        {
          text: "Try Again",
          onPress: () => {
            setCurrent(0);
            setScore(0);
            setSelected(null);
            setTimerResetSignal((s) => s + 1);
          },
        },
        {
          text: "Exit",
          onPress: () => navigation.navigate("Categories"),
          style: "cancel",
        },
      ]
    );
  }
//read question
  function readQuestion() {
    if (!questions.length) return;
    const q = questions[current];
    // Construct text
    const text = `${q.question}. Options are: ${q.options.join(", ")}`;
    Speech.speak(text, { rate: 1.0, pitch: 1.0 });
  }

  if (!questions.length) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1abc9c" />
        <Text style={{ marginTop: 12 }}>Loading questions...</Text>
      </View>
    );
  }

  const q = questions[current];

  return (
    <ImageBackground
      source={require("../img/4.jpg")}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerText}>{category}</Text>
          <Text style={styles.headerText}>
            Q {current + 1} / {questions.length}
          </Text>
        </View>

        {/* Timer */}
        <View style={styles.timerWrapper}>
          <Timer
            seconds={30}
            onExpire={onTimeout}
            resetSignal={timerResetSignal}
          />
        </View>

        {/*Read Aloud Button */}
        <TouchableOpacity style={styles.voiceButton} onPress={readQuestion}>
          <Text style={styles.voiceText}>🔊 Read Question</Text>
        </TouchableOpacity>

        {/* Question */}
        <View style={styles.cardWrapper}>
          <QuestionCard q={q} onSelect={handleSelect} selected={selected} />
        </View>

        {/* Score */}
        <Text style={styles.scoreText}>Score: {score}</Text>

        {/* Quit Button */}
        <TouchableOpacity
          style={styles.quitButton}
          onPress={() => navigation.navigate("Categories")}
        >
          <Text style={styles.quitText}>Quit</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  headerText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
  },
  timerWrapper: {
    alignItems: "center",
    marginBottom: 10,
  },
  voiceButton: {
    backgroundColor: "#3498db",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 20,
  },
  voiceText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  cardWrapper: {
    flex: 1,
    justifyContent: "center",
  },
  scoreText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
    textAlign: "center",
    marginVertical: 10,
  },
  quitButton: {
    backgroundColor: "#e74c3c",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 12,
  },
  quitText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
});










