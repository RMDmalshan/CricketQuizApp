import React, { useEffect, useState } from "react";
import { Text, View } from "react-native";

type Props = {
  seconds: number;
  onExpire: () => void;
  resetSignal?: number; // change to restart
};

export default function Timer({ seconds, onExpire, resetSignal }: Props) {
  const [time, setTime] = useState(seconds);

  useEffect(() => {
    setTime(seconds);
  }, [seconds, resetSignal]);

  useEffect(() => {
    const t = setInterval(() => {
      setTime((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          onExpire();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [seconds, resetSignal]);

  return (
    <View style={{ padding: 8 }}>
      <Text style={{ fontSize: 18, fontWeight: "700" }}>Time: {time}s</Text>
    </View>
  );
}
