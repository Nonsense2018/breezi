// Configuration validation and runtime guards

export interface AppConfig {
  firebase: {
    apiKey: string | undefined;
    projectId: string | undefined;
    appId: string | undefined;
    authDomain: string;
    storageBucket: string;
  };
  airnow: {
    apiKey: string | undefined;
  };
  environment: string;
}

export interface ConfigValidation {
  isValid: boolean;
  missing: string[];
  warnings: string[];
}

// Get configuration from environment
export function getConfig(): AppConfig {
  return {
    firebase: {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
      authDomain: import.meta.env.VITE_FIREBASE_PROJECT_ID 
        ? `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`
        : "",
      storageBucket: import.meta.env.VITE_FIREBASE_PROJECT_ID
        ? `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebasestorage.app`
        : "",
    },
    airnow: {
      apiKey: import.meta.env.VITE_AIRNOW_API_KEY,
    },
    environment: import.meta.env.MODE || "development",
  };
}

// Validate configuration
export function validateConfig(): ConfigValidation {
  const config = getConfig();
  const missing: string[] = [];
  const warnings: string[] = [];

  // Required Firebase keys
  if (!config.firebase.apiKey) {
    missing.push("VITE_FIREBASE_API_KEY");
  }
  if (!config.firebase.projectId) {
    missing.push("VITE_FIREBASE_PROJECT_ID");
  }
  if (!config.firebase.appId) {
    missing.push("VITE_FIREBASE_APP_ID");
  }

  // Required API keys
  if (!config.airnow.apiKey) {
    warnings.push("VITE_AIRNOW_API_KEY - Air quality data will not be available");
  }

  return {
    isValid: missing.length === 0,
    missing,
    warnings,
  };
}

// Print configuration (with redacted secrets)
export function printConfig(): void {
  const config = getConfig();
  const validation = validateConfig();

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🔧 BREEZI CONFIGURATION");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  
  console.log("\n📦 Environment:", config.environment);
  
  console.log("\n🔥 Firebase Configuration:");
  console.log("  - API Key:", redact(config.firebase.apiKey));
  console.log("  - Project ID:", config.firebase.projectId || "❌ MISSING");
  console.log("  - App ID:", redact(config.firebase.appId));
  console.log("  - Auth Domain:", config.firebase.authDomain || "❌ MISSING");
  console.log("  - Storage Bucket:", config.firebase.storageBucket || "❌ MISSING");
  
  console.log("\n🌤️  AirNow API:");
  console.log("  - API Key:", redact(config.airnow.apiKey));
  
  console.log("\n✅ Validation Status:");
  console.log("  - Valid:", validation.isValid ? "✅ YES" : "❌ NO");
  
  if (validation.missing.length > 0) {
    console.log("\n❌ Missing Required Keys:");
    validation.missing.forEach(key => console.log(`  - ${key}`));
  }
  
  if (validation.warnings.length > 0) {
    console.log("\n⚠️  Warnings:");
    validation.warnings.forEach(warning => console.log(`  - ${warning}`));
  }
  
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
}

// Redact sensitive values for logging
function redact(value: string | undefined): string {
  if (!value) return "❌ MISSING";
  if (value.length <= 8) return "***";
  return `${value.substring(0, 4)}...${value.substring(value.length - 4)}`;
}

// Get user-friendly error message
export function getConfigErrorMessage(validation: ConfigValidation): string {
  if (validation.isValid) return "";
  
  const parts: string[] = [];
  
  if (validation.missing.length > 0) {
    parts.push("Missing required configuration:");
    parts.push(...validation.missing.map(key => `• ${key}`));
  }
  
  if (validation.warnings.length > 0) {
    parts.push("");
    parts.push("Configuration warnings:");
    parts.push(...validation.warnings.map(warning => `• ${warning}`));
  }
  
  return parts.join("\n");
}
