import { getCached, setCache } from "./cache.js";

const BASE_URL = "https://api.spoonacular.com";

function cacheKey(prefix, params) {
  return `${prefix}:${JSON.stringify(params)}`;
}

export async function findRecipesByIngredients(ingredients, { apiKey, number = 5, ranking = 2, ignorePantry = true, useCache = true, ttlMs } = {}) {
  if (!apiKey) throw new Error("SPOONACULAR_API_KEY is required");
  if (!ingredients?.length) throw new Error("At least one ingredient is required");

  const params = { ingredients: ingredients.join(","), number, ranking, ignorePantry };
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
