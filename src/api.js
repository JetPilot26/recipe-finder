const BASE_URL = "https://api.spoonacular.com";

export async function findRecipesByIngredients(ingredients, { apiKey, number = 5, ranking = 2, ignorePantry = true } = {}) {
  if (!apiKey) throw new Error("SPOONACULAR_API_KEY is required");
  if (!ingredients?.length) throw new Error("At least one ingredient is required");

  const params = new URLSearchParams({
    ingredients: ingredients.join(","),
    number: String(number),
    ranking: String(ranking),
    ignorePantry: String(ignorePantry),
    apiKey
  });

  const response = await fetch(`${BASE_URL}/recipes/findByIngredients?${params}`);
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Spoonacular API error: ${response.status} ${error}`);
  }
  return response.json();
}

export async function getRecipeInformation(id, { apiKey, includeNutrition = true } = {}) {
  if (!apiKey) throw new Error("SPOONACULAR_API_KEY is required");

  const params = new URLSearchParams({
    includeNutrition: String(includeNutrition),
    apiKey
  });

  const response = await fetch(`${BASE_URL}/recipes/${id}/information?${params}`);
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Spoonacular API error: ${response.status} ${error}`);
  }
  return response.json();
}

export async function getRecipeInstructions(id, { apiKey } = {}) {
  if (!apiKey) throw new Error("SPOONACULAR_API_KEY is required");

  const response = await fetch(`${BASE_URL}/recipes/${id}/analyzedInstructions?apiKey=${apiKey}`);
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Spoonacular API error: ${response.status} ${error}`);
  }
  return response.json();
}