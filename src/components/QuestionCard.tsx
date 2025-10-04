import React from "react";
import {
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  StyleProp,
  TextStyle,
  ViewStyle,
} from "react-native";
import { Question } from "../types";

// Define the props
type Props = {
  q: Question;
  onSelect: (option: string) => void;
  selected?: string | null;
};

export default function QuestionCard({ q, onSelect, selected }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.question}>{q.question}</Text>

      {q.options.map((opt) => {
        // explicitly type as style arrays
        let optionStyle: StyleProp<ViewStyle>[] = [styles.option];
        let textStyle: StyleProp<TextStyle>[] = [styles.optionText];

        if (selected) {
          if (opt === q.correct) {
            optionStyle.push(styles.correct);
            textStyle.push({ color: "#fff" });
          } else if (opt === selected && opt !== q.correct) {
            optionStyle.push(styles.incorrect);
            textStyle.push({ color: "#fff" });
          }
        }

        return (
          <TouchableOpacity
            key={opt}
            onPress={() => onSelect(opt)}
            style={optionStyle}
            disabled={!!selected}
          >
            <Text style={textStyle}>{opt}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: "#fff",
    margin: 8,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
  question: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
    color: "#2c3e50",
    textAlign: "center",
  },
  option: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: "#ecf0f1",
    alignItems: "center",
  },
  optionText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2c3e50",
  },
  correct: {
    backgroundColor: "#2ecc71", // green
  },
  incorrect: {
    backgroundColor: "#e74c3c", // red
  },
});
