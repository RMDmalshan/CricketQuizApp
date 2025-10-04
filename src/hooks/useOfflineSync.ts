import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { getDownloadURL, ref as storageRef, uploadString } from "firebase/storage";
import { useEffect } from "react";
import { db, storage } from "../firebase/config";

const QUEUE_KEY = "quiz_upload_queue_v1";

type QueuedItem = {
  username: string;
  score: number;
  selfieBase64?: string; // base64 string, no data:image prefix, raw base64
  category?: string;
  timestamp?: number;
};

async function flushQueue() {
  const qRaw = await AsyncStorage.getItem(QUEUE_KEY);
  if (!qRaw) return;
  const queue: QueuedItem[] = JSON.parse(qRaw);
  if (!queue.length) return;

  // Attempt to upload each item
  const remaining: QueuedItem[] = [];
  for (const item of queue) {
    try {
      let url = item.selfieBase64 ? "" : "";
      if (item.selfieBase64) {
        const name = `selfies/${item.username}_${Date.now()}.jpg`;
        const sRef = storageRef(storage, name);
        // upload base64
        await uploadString(sRef, item.selfieBase64, "base64", { contentType: "image/jpeg" });
        url = await getDownloadURL(sRef);
      }
      // Add leaderboard entry
      await addDoc(collection(db, "leaderboard"), {
        username: item.username,
        score: item.score,
        selfieUrl: url || null,
        category: item.category || null,
        timestamp: serverTimestamp(),
      });
    } catch (err) {
      // keep this item in remaining queue
      remaining.push(item);
    }
  }

  if (remaining.length) {
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(remaining));
  } else {
    await AsyncStorage.removeItem(QUEUE_KEY);
  }
}

export function useOfflineSync() {
  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      if (state.isConnected) {
        flushQueue().catch(console.warn);
      }
    });

    // Try at mount as well
    NetInfo.fetch().then((s) => {
      if (s.isConnected) flushQueue().catch(console.warn);
    });

    return () => unsub();
  }, []);
}

// utility to queue item
export async function queueResult(item: QueuedItem) {
  const qRaw = await AsyncStorage.getItem(QUEUE_KEY);
  const queue: QueuedItem[] = qRaw ? JSON.parse(qRaw) : [];
  queue.unshift(item);
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}
