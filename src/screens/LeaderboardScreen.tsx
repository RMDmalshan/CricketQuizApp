import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { FlatList, Image, Text, View } from "react-native";
import { db } from "../firebase/config";
import { LeaderboardItem } from "../types";

export default function LeaderboardScreen() {
  const [list, setList] = useState<LeaderboardItem[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const q = query(collection(db, "leaderboard"), orderBy("score", "desc"), limit(10));
        const snap = await getDocs(q);
        const arr = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
        setList(arr);
      } catch (err) {
        console.warn("Error loading leaderboard", err);
      }
    })();
  }, []);

  return (
    <View style={{ flex: 1, padding: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: "700", marginBottom: 12 }}>Top 10 Leaders</Text>
      <FlatList
        data={list}
        keyExtractor={(i) => i.id || Math.random().toString()}
        renderItem={({ item, index }) => (
          <View style={{ flexDirection: "row", alignItems: "center", padding: 8, borderBottomWidth: 0.5 }}>
            <Text style={{ width: 30 }}>{index + 1}.</Text>
            {item.selfieUrl ? (
              <Image source={{ uri: item.selfieUrl }} style={{ width: 48, height: 48, borderRadius: 24, marginRight: 12 }} />
            ) : (
              <View style={{ width: 48, height: 48, borderRadius: 24, marginRight: 12, backgroundColor: "#eee" }} />
            )}
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: "700" }}>{item.username}</Text>
              <Text>Score: {item.score}</Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

