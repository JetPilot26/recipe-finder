import test from "node:test";
import assert from "node:assert/strict";
import { formatRecipeList, formatRecipeDetail, formatRecipeSummary } from "../src/format.js";

const mockRecipe = {
  id: 12345,
  title: "Chicken Stir Fry",
  readyInMinutes: 30,
  servings: 4,
  usedIngredientCount: 3,
  missedIngredientCount: 2,
  missedIngredients: [{ name: "soy sauce" }, { name: "ginger" }],
  unusedIngredients: [{ name: "garlic" }],
  likes: 150
};

const mockDetailRecipe = {
  id: 12345,
  title: "Chicken Stir Fry",
  readyInMinutes: 30,
  servings: 4,
  sourceName: "Food Network",
  sourceUrl: "https://example.com/recipe",
  summary: "A quick and easy chicken stir fry with vegetables. This dish is perfect for busy weeknights.",
  nutrition: {
    nutrients: [
      { name: "Calories", amount: 350, unit: "kcal" },
      { name: "Protein", amount: 30, unit: "g" },
      { name: "Carbohydrates", amount: 25, unit: "g" },
      { name: "Fat", amount: 15, unit: "g" },
      { name: "Fiber", amount: 4, unit: "g" },
      { name: "Sugar", amount: 8, unit: "g" },
      { name: "Sodium", amount: 800, unit: "mg" }
    ]
  },
  extendedIngredients: [
    { original: "2 chicken breasts, sliced" },
    { original: "2 cups mixed vegetables" },
    { original: "3 tbsp soy sauce" },
    { original: "1 tbsp ginger, minced" }
  ]
};

const mockInstructions = [{
  steps: [
    { number: 1, step: "Heat oil in a large wok over high heat." },
    { number: 2, step: "Add chicken and stir-fry until cooked through, about 5 minutes." },
    { number: 3, step: "Add vegetables and stir-fry for 3 minutes." },
    { number: 4, step: "Add sauce and toss to combine." }
  ]
}];

test("formatRecipeSummary includes key details", () => {
  const output = formatRecipeSummary(mockRecipe);
  assert.ok(output.includes("Chicken Stir Fry"));
  assert.ok(output.includes("30 min"));
  assert.ok(output.includes("4"));
  assert.ok(output.includes("Used ingredients: 3"));
  assert.ok(output.includes("Missing: 2"));
  assert.ok(output.includes("soy sauce"));
  assert.ok(output.includes("150 likes"));
});

test("formatRecipeDetail includes all sections", () => {
  const output = formatRecipeDetail(mockDetailRecipe, mockInstructions);
  assert.ok(output.includes("Chicken Stir Fry"));
  assert.ok(output.includes("Food Network"));
  assert.ok(output.includes("Description:"));
  assert.ok(output.includes("Nutrition"));
  assert.ok(output.includes("Calories: 350.0 kcal"));
  assert.ok(output.includes("Protein: 30.0 g"));
  assert.ok(output.includes("Ingredients:"));
  assert.ok(output.includes("2 chicken breasts, sliced"));
  assert.ok(output.includes("Instructions:"));
  assert.ok(output.includes("Heat oil in a large wok"));
  assert.ok(output.includes("example.com/recipe"));
});

test("formatRecipeList handles empty array", () => {
  const output = formatRecipeList([]);
  assert.equal(output, "No recipes found with those ingredients.");
});

test("formatRecipeList formats multiple recipes", () => {
  const output = formatRecipeList([mockRecipe, mockRecipe]);
  assert.ok(output.includes("1. "));
  assert.ok(output.includes("2. "));
  assert.ok(output.includes("Chicken Stir Fry"));
});