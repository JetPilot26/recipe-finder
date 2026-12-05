import test from "node:test";
import assert from "node:assert/strict";
import { findRecipesByIngredients, getRecipeInformation, getRecipeInstructions } from "../src/api.js";
import { getCached, setCache, clearCache, getCacheStats } from "../src/cache.js";

const mockRecipesResponse = [
  { id: 1, title: "Recipe 1", usedIngredientCount: 2, missedIngredientCount: 1 },
  { id: 2, title: "Recipe 2", usedIngredientCount: 1, missedIngredientCount: 2 }
];

const mockDetailResponse = {
  id: 1,
  title: "Test Recipe",
  readyInMinutes: 20,
  servings: 2
};

const mockInstructionsResponse = [{
  steps: [{ number: 1, step: "Step one" }]
}];

function createMockFetch(responses) {
  let callIndex = 0;
  return async (url) => {
    const response = responses[callIndex++];
    return {
      ok: true,
      json: async () => response,
      text: async () => JSON.stringify(response)
    };
  };
}

test("findRecipesByIngredients calls API with correct params", async () => {
  const mockFetch = createMockFetch([mockRecipesResponse]);
  const originalFetch = global.fetch;
  global.fetch = mockFetch;

  try {
    const result = await findRecipesByIngredients(["chicken", "rice"], { apiKey: "test-key" });
    assert.equal(result.length, 2);
    assert.equal(result[0].title, "Recipe 1");
  } finally {
    global.fetch = originalFetch;
  }
});

test("findRecipesByIngredients passes filter params to API", async () => {
  let capturedUrl = "";
  const mockFetch = async (url) => {
    capturedUrl = url;
    return {
      ok: true,
      json: async () => mockRecipesResponse,
      text: async () => JSON.stringify(mockRecipesResponse)
    };
  };
  const originalFetch = global.fetch;
  global.fetch = mockFetch;

  try {
    await findRecipesByIngredients(["chicken", "rice"], { 
      apiKey: "test-key",
      diet: "vegetarian",
      cuisine: "italian",
      maxReadyTime: 30,
      intolerances: ["dairy", "gluten"],
      type: "main course"
    });
    
    assert.ok(capturedUrl.includes("diet=vegetarian"));
    assert.ok(capturedUrl.includes("cuisine=italian"));
    assert.ok(capturedUrl.includes("maxReadyTime=30"));
    assert.ok(capturedUrl.includes("intolerances=dairy%2Cgluten"));
    assert.ok(capturedUrl.includes("type=main+course"));
  } finally {
    global.fetch = originalFetch;
  }
});

test("findRecipesByIngredients throws on missing apiKey", async () => {
  await assert.rejects(
    findRecipesByIngredients(["chicken"], {}),
    /SPOONACULAR_API_KEY is required/
  );
});

test("findRecipesByIngredients throws on empty ingredients", async () => {
  await assert.rejects(
    findRecipesByIngredients([], { apiKey: "test-key" }),
    /At least one ingredient is required/
  );
});

test("getRecipeInformation calls API with correct params", async () => {
  const mockFetch = createMockFetch([mockDetailResponse]);
  const originalFetch = global.fetch;
  global.fetch = mockFetch;

  try {
    const result = await getRecipeInformation(123, { apiKey: "test-key" });
    assert.equal(result.id, 1);
    assert.equal(result.title, "Test Recipe");
  } finally {
    global.fetch = originalFetch;
  }
});

test("getRecipeInstructions calls API with correct params", async () => {
  const mockFetch = createMockFetch([mockInstructionsResponse]);
  const originalFetch = global.fetch;
  global.fetch = mockFetch;

  try {
    const result = await getRecipeInstructions(123, { apiKey: "test-key" });
    assert.equal(result.length, 1);
    assert.equal(result[0].steps[0].step, "Step one");
  } finally {
    global.fetch = originalFetch;
  }
});

test("cache: set and get", () => {
  clearCache();
  setCache("test-key", { data: "test-value" });
  const cached = getCached("test-key");
  assert.deepEqual(cached, { data: "test-value" });
});

test("cache: clear works", () => {
  clearCache();
  setCache("clear-key", { data: "clear-value" });
  clearCache();
  const cached = getCached("clear-key");
  assert.equal(cached, null);
});

test("cache: stats", () => {
  clearCache();
  setCache("stat-key", { data: "stat-value" });
  const stats = getCacheStats();
  assert.equal(stats.total, 1);
  assert.equal(stats.valid, 1);
  assert.equal(stats.expired, 0);
});
