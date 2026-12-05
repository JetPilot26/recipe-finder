import { getCached, setCache } from "./cache.js";

const BASE_URL = "https://api.spoonacular.com";

function cacheKey(prefix, params) {
  return `${prefix}:${JSON.stringify(params)}`;
}

const VALID_DIETS = [
  "vegetarian", "vegan", "gluten-free", "ketogenic", "paleo", 
  "low-carb", "whole30", "low-fat", "high-protein"
];

const VALID_CUISINES = [
  "italian", "chinese", "mexican", "american", "indian", 
  "japanese", "thai", "french", "mediterranean", "greek", 
  "spanish", "german", "korean", "vietnamese", "middle-eastern"
];

const VALID_INTOLERANCES = [
  "dairy", "egg", "gluten", "grain", "peanut", "seafood", 
  "sesame", "shellfish", "soy", "sulfite", "tree-nut", "wheat"
];

const VALID_TYPES = [
  "main course", "side dish", "dessert", "appetizer", "salad", 
  "bread", "breakfast", "soup", "beverage", "sauce", "marinade", 
  "fingerfood", "snack", "drink"
];

function buildSearchParams(ingredients, options) {
  const params = {
    ingredients: ingredients.join(","),
    number: options.number || 5,
    ranking: options.ranking || 2,
    ignorePantry: options.ignorePantry !== false
  };

  if (options.diet) params.diet = options.diet;
  if (options.cuisine) params.cuisine = options.cuisine;
  if (options.maxReadyTime) params.maxReadyTime = options.maxReadyTime;
  if (options.intolerances) params.intolerances = options.intolerances;
  if (options.type) params.type = options.type;

  return params;
}

export async function findRecipesByIngredients(ingredients, { apiKey, useCache = true, ttlMs, ...filters } = {}) {
  if (!apiKey) throw new Error("SPOONACULAR_API_KEY is required");
  if (!ingredients?.length) throw new Error("At least one ingredient is required");

  const params = buildSearchParams(ingredients, filters);
  const key = cacheKey("search", params);

  if (useCache) {
    const cached = getCached(key, ttlMs);
    if (cached) return cached;
  }

  const searchParams = new URLSearchParams({ ...params, apiKey });
  const response = await fetch(`${BASE_URL}/recipes/findByIngredients?${searchParams}`);
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Spoonacular API error: ${response.status} ${error}`);
  }
  const data = await response.json();

  if (useCache) setCache(key, data);
  return data;
}

export async function getRecipeInformation(id, { apiKey, includeNutrition = true, useCache = true, ttlMs } = {}) {
  if (!apiKey) throw new Error("SPOONACULAR_API_KEY is required");

  const params = { includeNutrition };
  const key = cacheKey(`detail:${id}`, params);

  if (useCache) {
    const cached = getCached(key, ttlMs);
    if (cached) return cached;
  }

  const searchParams = new URLSearchParams({ includeNutrition: String(includeNutrition), apiKey });
  const response = await fetch(`${BASE_URL}/recipes/${id}/information?${searchParams}`);
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Spoonacular API error: ${response.status} ${error}`);
  }
  const data = await response.json();

  if (useCache) setCache(key, data);
  return data;
}

export async function getRecipeInstructions(id, { apiKey, useCache = true, ttlMs } = {}) {
  if (!apiKey) throw new Error("SPOONACULAR_API_KEY is required");

  const key = cacheKey(`instructions:${id}`, {});

  if (useCache) {
    const cached = getCached(key, ttlMs);
    if (cached) return cached;
  }

  const response = await fetch(`${BASE_URL}/recipes/${id}/analyzedInstructions?apiKey=${apiKey}`);
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Spoonacular API error: ${response.status} ${error}`);
  }
  const data = await response.json();

  if (useCache) setCache(key, data);
  return data;
}

export { VALID_DIETS, VALID_CUISINES, VALID_INTOLERANCES, VALID_TYPES };
