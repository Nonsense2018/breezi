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

    // Load from localStorage first
    const localLogs = localStorage.getItem(`logs_${user.uid}`);
    if (localLogs) {
      try {
        const parsed = JSON.parse(localLogs);
        const logsWithDates = parsed.map((log: any) => ({
          ...log,
          timestamp: new Date(log.timestamp),
        }));
        setLogs(logsWithDates);
        setLoading(false);
      } catch (e) {
        console.error("Error parsing local logs:", e);
      }
    }

    // Try to sync with Firestore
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
        
        if (logsData.length > 0) {
          setLogs(logsData);
          localStorage.setItem(`logs_${user.uid}`, JSON.stringify(logsData));
        }
        setLoading(false);
      },
      (err) => {
        console.warn("Firestore sync failed, using local data:", err);
        setError(err as Error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const addLog = async (logEntry: InsertLogEntry) => {
    if (!user) throw new Error("Not authenticated");

    const newLog = {
      ...logEntry,
      id: `local_${Date.now()}_${Math.random()}`,
    };

    // Save to localStorage immediately
    const localLogs = JSON.parse(localStorage.getItem(`logs_${user.uid}`) || '[]');
    localLogs.unshift(newLog);
    localStorage.setItem(`logs_${user.uid}`, JSON.stringify(localLogs));

    // Update local state
    setLogs(prev => [newLog as LogEntry, ...prev]);

    // Try Firestore in background
    try {
      const logsRef = collection(db, "logs", user.uid, "entries");
      const docData = {
        ...logEntry,
        timestamp: Timestamp.fromDate(logEntry.timestamp),
      };
      await addDoc(logsRef, docData);
    } catch (error) {
      console.warn("Firestore save failed, log saved locally:", error);
    }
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

    // Delete from localStorage
    const localLogs = JSON.parse(localStorage.getItem(`logs_${user.uid}`) || '[]');
    const filtered = localLogs.filter((log: any) => log.id !== logId);
    localStorage.setItem(`logs_${user.uid}`, JSON.stringify(filtered));

    // Update local state
    setLogs(prev => prev.filter(log => log.id !== logId));

    // Try Firestore
    try {
      const logRef = doc(db, "logs", user.uid, "entries", logId);
      await deleteDoc(logRef);
    } catch (error) {
      console.warn("Firestore delete failed, deleted locally:", error);
    }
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
