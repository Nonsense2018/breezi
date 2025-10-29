import { useEffect, useState } from "react";
import { collection, query, addDoc, updateDoc, deleteDoc, doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import type { AlertRule, InsertAlertRule } from "@shared/schema";

export function useAlerts() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<AlertRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!user) {
      setAlerts([]);
      setLoading(false);
      return;
    }

    const alertsRef = collection(db, "alerts", user.uid, "rules");
    const q = query(alertsRef);

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const alertsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as AlertRule[];
        setAlerts(alertsData);
        setLoading(false);
      },
      (err) => {
        setError(err as Error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const addAlert = async (alertRule: InsertAlertRule) => {
    if (!user) throw new Error("Not authenticated");

    const alertsRef = collection(db, "alerts", user.uid, "rules");
    await addDoc(alertsRef, alertRule);
  };

  const updateAlert = async (alertId: string, updates: Partial<AlertRule>) => {
    if (!user) throw new Error("Not authenticated");

    const alertRef = doc(db, "alerts", user.uid, "rules", alertId);
    await updateDoc(alertRef, updates);
  };

  const deleteAlert = async (alertId: string) => {
    if (!user) throw new Error("Not authenticated");

    const alertRef = doc(db, "alerts", user.uid, "rules", alertId);
    await deleteDoc(alertRef);
  };

  return {
    alerts,
    loading,
    error,
    addAlert,
    updateAlert,
    deleteAlert,
  };
}
