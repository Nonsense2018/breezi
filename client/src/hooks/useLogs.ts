import { useEffect, useState } from "react";
import { collection, query, orderBy, addDoc, updateDoc, deleteDoc, doc, onSnapshot, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import type { LogEntry, InsertLogEntry } from "@shared/schema";

export function useLogs() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!user) {
      setLogs([]);
      setLoading(false);
      return;
    }

    const logsRef = collection(db, "logs", user.uid, "entries");
    const q = query(logsRef, orderBy("timestamp", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const logsData = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            timestamp: data.timestamp?.toDate() || new Date(),
          } as LogEntry;
        });
        setLogs(logsData);
        setLoading(false);
      },
      (err) => {
        setError(err as Error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const addLog = async (logEntry: InsertLogEntry) => {
    if (!user) throw new Error("Not authenticated");

    const logsRef = collection(db, "logs", user.uid, "entries");
    const docData = {
      ...logEntry,
      timestamp: Timestamp.fromDate(logEntry.timestamp),
    };

    await addDoc(logsRef, docData);
  };

  const updateLog = async (logId: string, updates: Partial<InsertLogEntry>) => {
    if (!user) throw new Error("Not authenticated");

    const logRef = doc(db, "logs", user.uid, "entries", logId);
    
    // Convert timestamp to Firestore Timestamp if present
    const docData = updates.timestamp 
      ? { ...updates, timestamp: Timestamp.fromDate(updates.timestamp) }
      : updates;
    
    await updateDoc(logRef, docData);
  };

  const deleteLog = async (logId: string) => {
    if (!user) throw new Error("Not authenticated");

    const logRef = doc(db, "logs", user.uid, "entries", logId);
    await deleteDoc(logRef);
  };

  return {
    logs,
    loading,
    error,
    addLog,
    updateLog,
    deleteLog,
  };
}
