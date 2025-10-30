// Server-side configuration validation

export interface ServerConfig {
  airnow: {
    apiKey: string | undefined;
  };
  firebase: {
    projectId: string | undefined;
  };
  environment: string;
}

export function getServerConfig(): ServerConfig {
  return {
    airnow: {
      apiKey: process.env.VITE_AIRNOW_API_KEY,
    },
    firebase: {
      projectId: process.env.VITE_FIREBASE_PROJECT_ID,
    },
    environment: process.env.NODE_ENV || "development",
  };
}

export interface ConfigValidation {
  isValid: boolean;
  missing: string[];
  warnings: string[];
}

export function validateServerConfig(): ConfigValidation {
  const config = getServerConfig();
  const missing: string[] = [];
  const warnings: string[] = [];

  // AirNow API key is optional but recommended
  if (!config.airnow.apiKey) {
    warnings.push("VITE_AIRNOW_API_KEY - Air quality API routes will fail");
  }

  return {
    isValid: missing.length === 0,
    missing,
    warnings,
  };
}

// Redact sensitive values for logging
function redact(value: string | undefined): string {
  if (!value) return "❌ MISSING";
  if (value.length <= 8) return "***";
  return `${value.substring(0, 4)}...${value.substring(value.length - 4)}`;
}

export function printServerConfig(): void {
  const config = getServerConfig();
  const validation = validateServerConfig();

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🔧 SERVER CONFIGURATION");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  
  console.log("\n📦 Environment:", config.environment);
  
  console.log("\n🌤️  AirNow API:");
  console.log("  - API Key:", redact(config.airnow.apiKey));
  
  console.log("\n🔥 Firebase:");
  console.log("  - Project ID:", config.firebase.projectId || "❌ MISSING");
  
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
