import { createContext, useContext, useEffect, useState } from "react";
import { 
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import type { UserProfile } from "@shared/schema";

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateUserProfile: (profile: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        try {
          // Try localStorage first for instant load
          const cachedProfile = localStorage.getItem(`profile_${firebaseUser.uid}`);
          if (cachedProfile) {
            const parsed = JSON.parse(cachedProfile);
            setUserProfile({
              ...parsed,
              createdAt: parsed.createdAt ? new Date(parsed.createdAt) : new Date(),
            });
          }

          // Then try Firestore
          const profileDoc = await getDoc(doc(db, "users", firebaseUser.uid));
          if (profileDoc.exists()) {
            const firestoreProfile = profileDoc.data() as UserProfile;
            setUserProfile(firestoreProfile);
            localStorage.setItem(`profile_${firebaseUser.uid}`, JSON.stringify(firestoreProfile));
          } else {
            // Profile doesn't exist - create default
            const defaultProfile: UserProfile = {
              uid: firebaseUser.uid,
              email: firebaseUser.email || "",
              displayName: firebaseUser.displayName || "User",
              thresholdAqi: 100,
              units: "F",
              darkMode: false,
              a11yTextScale: 1.0,
              createdAt: new Date(),
            };
            
            // Try to save to Firestore but don't fail if it doesn't work
            try {
              await setDoc(doc(db, "users", firebaseUser.uid), defaultProfile);
            } catch (e) {
              console.warn("Firestore save failed, using local storage:", e);
            }
            
            // Always save to localStorage as backup
            localStorage.setItem(`profile_${firebaseUser.uid}`, JSON.stringify(defaultProfile));
            setUserProfile(defaultProfile);
          }
        } catch (error) {
          console.error("Error loading user profile:", error);
          // Fallback to localStorage or create new profile
          const cachedProfile = localStorage.getItem(`profile_${firebaseUser.uid}`);
          if (cachedProfile) {
            const parsed = JSON.parse(cachedProfile);
            setUserProfile({
              ...parsed,
              createdAt: parsed.createdAt ? new Date(parsed.createdAt) : new Date(),
            });
          } else {
            const fallbackProfile: UserProfile = {
              uid: firebaseUser.uid,
              email: firebaseUser.email || "",
              displayName: firebaseUser.displayName || "User",
              thresholdAqi: 100,
              units: "F",
              darkMode: false,
              a11yTextScale: 1.0,
              createdAt: new Date(),
            };
            localStorage.setItem(`profile_${firebaseUser.uid}`, JSON.stringify(fallbackProfile));
            setUserProfile(fallbackProfile);
          }
        }
      } else {
        setUserProfile(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signUp = async (email: string, password: string, displayName: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    
    // Create user profile
    const profile: UserProfile = {
      uid: userCredential.user.uid,
      email,
      displayName,
      thresholdAqi: 100,
      units: "F",
      darkMode: false,
      a11yTextScale: 1.0,
      createdAt: new Date(),
    };
    
    // Save to localStorage immediately
    localStorage.setItem(`profile_${userCredential.user.uid}`, JSON.stringify(profile));
    
    // Try Firestore but don't fail if it doesn't work
    try {
      await setDoc(doc(db, "users", userCredential.user.uid), profile);
    } catch (error) {
      console.warn("Firestore save failed, profile saved locally:", error);
    }
    
    setUserProfile(profile);
  };

  const signIn = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    setUserProfile(null);
  };

  const updateUserProfile = async (updates: Partial<UserProfile>) => {
    if (!user) throw new Error("No user logged in");
    
    const updatedProfile = { ...userProfile, ...updates } as UserProfile;
    
    // Save to localStorage immediately
    localStorage.setItem(`profile_${user.uid}`, JSON.stringify(updatedProfile));
    
    // Try Firestore but don't fail if it doesn't work
    try {
      await setDoc(doc(db, "users", user.uid), updatedProfile, { merge: true });
    } catch (error) {
      console.warn("Firestore update failed, saved locally:", error);
    }
    
    setUserProfile(updatedProfile);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      userProfile, 
      loading, 
      signUp, 
      signIn, 
      signOut,
      updateUserProfile,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
