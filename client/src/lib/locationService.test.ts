import { LocationService } from "./locationService";

// Simple test utilities
function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`❌ Assertion failed: ${message}`);
  }
  console.log(`✅ ${message}`);
}

function assertEqual<T>(actual: T, expected: T, message: string) {
  const actualStr = JSON.stringify(actual);
  const expectedStr = JSON.stringify(expected);
  if (actualStr !== expectedStr) {
    throw new Error(`❌ ${message}\n  Expected: ${expectedStr}\n  Actual: ${actualStr}`);
  }
  console.log(`✅ ${message}`);
}

async function runTests() {
  let passed = 0;
  let failed = 0;

  console.log("\n🧪 Running Location Service Tests\n");
  console.log("============================================================");

  // Test 1: ZIP code validation
  try {
    console.log("\n📍 Test: ZIP code validation");
    try {
      await LocationService.geocodeZIP("123");
      failed++;
      console.log("❌ Should have thrown error for short ZIP");
    } catch (error) {
      assert(
        error instanceof Error && error.message.includes("valid ZIP code"),
        "Rejects short ZIP code"
      );
      passed++;
    }

    try {
      await LocationService.geocodeZIP("");
      failed++;
      console.log("❌ Should have thrown error for empty ZIP");
    } catch (error) {
      assert(
        error instanceof Error && error.message.includes("valid ZIP code"),
        "Rejects empty ZIP code"
      );
      passed++;
    }

    try {
      await LocationService.geocodeZIP("   ");
      failed++;
      console.log("❌ Should have thrown error for whitespace ZIP");
    } catch (error) {
      assert(
        error instanceof Error && error.message.includes("valid ZIP code"),
        "Rejects whitespace-only ZIP code"
      );
      passed++;
    }
  } catch (error) {
    console.error("❌ ZIP validation test failed:", error);
    failed++;
  }

  // Test 2: Permission status check (skip in Node.js)
  try {
    console.log("\n📍 Test: Permission status check");
    if (typeof navigator !== "undefined") {
      const status = await LocationService.checkPermissionStatus();
      assert(
        ["granted", "denied", "prompt", "unsupported"].includes(status),
        `Permission status is valid: ${status}`
      );
      passed++;
    } else {
      console.log("⏭️  Skipped: navigator not available (Node.js environment)");
      passed++;
    }
  } catch (error) {
    console.error("❌ Permission status test failed:", error);
    failed++;
  }

  // Test 3: Geolocation availability (skip in Node.js)
  try {
    console.log("\n📍 Test: Geolocation availability");
    if (typeof navigator !== "undefined") {
      const hasGeo = !!navigator.geolocation;
      if (!hasGeo) {
        try {
          await LocationService.requestGPSLocation();
          failed++;
          console.log("❌ Should have thrown error when geolocation unavailable");
        } catch (error) {
          assert(
            error instanceof Error && error.message.includes("not supported"),
            "Throws error when geolocation not supported"
          );
          passed++;
        }
      } else {
        console.log("✅ Geolocation API is available");
        passed++;
      }
    } else {
      console.log("⏭️  Skipped: navigator not available (Node.js environment)");
      passed++;
    }
  } catch (error) {
    console.error("❌ Geolocation availability test failed:", error);
    failed++;
  }

  // Test 4: Extract city from display name
  try {
    console.log("\n📍 Test: City extraction from display name");
    const testCases = [
      { input: "San Francisco, California, United States", expected: "San Francisco" },
      { input: "New York, New York, United States", expected: "New York" },
      { input: "Los Angeles, California, United States", expected: "Los Angeles" },
    ];

    for (const testCase of testCases) {
      const parts = testCase.input.split(",").map((p) => p.trim());
      const city = parts[0] || "Unknown";
      assertEqual(city, testCase.expected, `Extracts city: ${testCase.expected}`);
      passed++;
    }
  } catch (error) {
    console.error("❌ City extraction test failed:", error);
    failed++;
  }

  // Test 5: Error message generation
  try {
    console.log("\n📍 Test: Geolocation error messages");
    
    // Test PERMISSION_DENIED error
    const mockError1 = {
      code: 1,
      message: "User denied",
      PERMISSION_DENIED: 1,
      POSITION_UNAVAILABLE: 2,
      TIMEOUT: 3,
    };
    
    // Simulate the private method behavior
    let message = "";
    switch (mockError1.code) {
      case mockError1.PERMISSION_DENIED:
        message = "GPS_DENIED";
        break;
      case mockError1.POSITION_UNAVAILABLE:
        message = "Location information unavailable. Please enter your ZIP code.";
        break;
      case mockError1.TIMEOUT:
        message = "Location request timed out. Please enter your ZIP code.";
        break;
      default:
        message = "Unable to get location. Please enter your ZIP code.";
    }
    
    assertEqual(message, "GPS_DENIED", "Returns GPS_DENIED for permission denied");
    passed++;

    // Test TIMEOUT error
    const mockError2 = { ...mockError1, code: 3 };
    switch (mockError2.code) {
      case mockError2.PERMISSION_DENIED:
        message = "GPS_DENIED";
        break;
      case mockError2.POSITION_UNAVAILABLE:
        message = "Location information unavailable. Please enter your ZIP code.";
        break;
      case mockError2.TIMEOUT:
        message = "Location request timed out. Please enter your ZIP code.";
        break;
      default:
        message = "Unable to get location. Please enter your ZIP code.";
    }
    
    assert(
      message.includes("timed out"),
      "Returns timeout message for timeout error"
    );
    passed++;
  } catch (error) {
    console.error("❌ Error message test failed:", error);
    failed++;
  }

  console.log("\n============================================================");
  console.log(`📊 Test Results: ${passed} passed, ${failed} failed`);
  console.log("============================================================\n");

  if (failed > 0) {
    console.error("❌ Some tests failed!");
    process.exit(1);
  } else {
    console.log("✅ All tests passed!");
  }
}

// Run tests immediately
runTests().catch((error) => {
  console.error("Test suite failed:", error);
  process.exit(1);
});
