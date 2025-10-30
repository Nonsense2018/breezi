/**
 * Unit tests for AQI Service Category Mapping
 * Run with: npx tsx client/src/lib/aqiService.test.ts
 */

import { getAqiCategory, getAqiCategoryName, getAqiColor, AQI_CATEGORIES } from "./aqiService";

// Test data: AQI values and expected categories
const testCases = [
  { aqi: 0, expected: "Good", level: "good", color: "#00E400" },
  { aqi: 25, expected: "Good", level: "good", color: "#00E400" },
  { aqi: 50, expected: "Good", level: "good", color: "#00E400" },
  { aqi: 55, expected: "Moderate", level: "moderate", color: "#FFFF00" },
  { aqi: 75, expected: "Moderate", level: "moderate", color: "#FFFF00" },
  { aqi: 100, expected: "Moderate", level: "moderate", color: "#FFFF00" },
  { aqi: 120, expected: "Unhealthy for Sensitive Groups", level: "usg", color: "#FF7E00" },
  { aqi: 150, expected: "Unhealthy for Sensitive Groups", level: "usg", color: "#FF7E00" },
  { aqi: 180, expected: "Unhealthy", level: "unhealthy", color: "#FF0000" },
  { aqi: 200, expected: "Unhealthy", level: "unhealthy", color: "#FF0000" },
  { aqi: 250, expected: "Very Unhealthy", level: "very_unhealthy", color: "#8F3F97" },
  { aqi: 350, expected: "Hazardous", level: "hazardous", color: "#7E0023" },
  { aqi: 500, expected: "Hazardous", level: "hazardous", color: "#7E0023" },
  { aqi: 600, expected: "Hazardous", level: "hazardous", color: "#7E0023" }, // > 500 fallback
];

// Test runner
function runTests() {
  console.log("\n🧪 Running AQI Category Mapping Tests\n");
  console.log("=" .repeat(60));
  
  let passed = 0;
  let failed = 0;

  testCases.forEach(({ aqi, expected, level, color }) => {
    const category = getAqiCategory(aqi);
    const categoryName = getAqiCategoryName(aqi);
    const categoryColor = getAqiColor(aqi);

    const nameMatch = categoryName === expected;
    const levelMatch = category.level === level;
    const colorMatch = categoryColor === color;
    const allMatch = nameMatch && levelMatch && colorMatch;

    if (allMatch) {
      passed++;
      console.log(`✅ AQI ${aqi.toString().padStart(3)} → ${categoryName} (${level})`);
    } else {
      failed++;
      console.log(`❌ AQI ${aqi.toString().padStart(3)} FAILED`);
      if (!nameMatch) {
        console.log(`   Expected name: ${expected}, got: ${categoryName}`);
      }
      if (!levelMatch) {
        console.log(`   Expected level: ${level}, got: ${category.level}`);
      }
      if (!colorMatch) {
        console.log(`   Expected color: ${color}, got: ${categoryColor}`);
      }
    }
  });

  console.log("=" .repeat(60));
  console.log(`\n📊 Test Results: ${passed} passed, ${failed} failed\n`);

  // Test category boundaries
  console.log("\n🎯 Testing EPA Category Boundaries:\n");
  console.log("=" .repeat(60));
  
  AQI_CATEGORIES.forEach(cat => {
    const minCategory = getAqiCategory(cat.min);
    const maxCategory = getAqiCategory(cat.max);
    
    const minMatch = minCategory.name === cat.name;
    const maxMatch = maxCategory.name === cat.name;
    
    if (minMatch && maxMatch) {
      console.log(`✅ ${cat.name.padEnd(35)} [${cat.min.toString().padStart(3)}-${cat.max.toString().padEnd(3)}]`);
    } else {
      console.log(`❌ ${cat.name} boundary test failed`);
      if (!minMatch) {
        console.log(`   Min value ${cat.min} → ${minCategory.name} (expected ${cat.name})`);
      }
      if (!maxMatch) {
        console.log(`   Max value ${cat.max} → ${maxCategory.name} (expected ${cat.name})`);
      }
    }
  });

  console.log("=" .repeat(60));

  // Test specific user requirements: 0/55/120/180
  console.log("\n🎯 User-Specified Test Cases (0/55/120/180):\n");
  console.log("=" .repeat(60));
  
  const userTests = [
    { aqi: 0, expected: "Good" },
    { aqi: 55, expected: "Moderate" },
    { aqi: 120, expected: "Unhealthy for Sensitive Groups" },
    { aqi: 180, expected: "Unhealthy" },
  ];

  userTests.forEach(({ aqi, expected }) => {
    const category = getAqiCategoryName(aqi);
    const match = category === expected;
    const icon = match ? "✅" : "❌";
    console.log(`${icon} AQI ${aqi.toString().padStart(3)} → ${category}`);
  });

  console.log("=" .repeat(60));

  // Summary
  if (failed === 0) {
    console.log("\n✅ All tests passed!\n");
    process.exit(0);
  } else {
    console.log(`\n❌ ${failed} test(s) failed\n`);
    process.exit(1);
  }
}

// Run tests
runTests();
