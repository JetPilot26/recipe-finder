import dotenv from "dotenv";
import { program } from "commander";
import { findRecipesByIngredients, getRecipeInformation, getRecipeInstructions, VALID_DIETS, VALID_CUISINES, VALID_INTOLERANCES, VALID_TYPES } from "./api.js";
import { formatRecipeList, formatRecipeDetail } from "./format.js";
import { getCacheStats, clearCache } from "./cache.js";

dotenv.config();

const apiKey = process.env.SPOONACULAR_API_KEY;

program
  .name("recipe-finder")
  .description("Find recipes by ingredients")
  .version("1.0.0");

program
  .command("search")
  .description("Find recipes by ingredients")
  .requiredOption("-i, --ingredients <ingredients...>", "Ingredients to search with (space-separated)")
  .option("-n, --number <number>", "Number of results (default: 5)", "5")
  .option("-d, --detail", "Show detailed recipe with instructions")
  .option("--no-cache", "Disable cache for this request")
  .option("--diet <diet>", `Diet filter (${VALID_DIETS.join(", ")})`)
  .option("--cuisine <cuisine>", `Cuisine filter (${VALID_CUISINES.join(", ")})`)
  .option("--max-time <minutes>", "Maximum ready time in minutes", parseInt)
  .option("--intolerances <intolerances...>", `Intolerances to exclude (${VALID_INTOLERANCES.join(", ")})`)
  .option("--type <type>", `Recipe type (${VALID_TYPES.join(", ")})`)
  .action(async (options) => {
    if (!apiKey) {
      console.error("Error: SPOONACULAR_API_KEY not set in .env");
      process.exit(1);
    }

    try {
      const recipes = await findRecipesByIngredients(options.ingredients, {
        apiKey,
        number: parseInt(options.number),
        useCache: options.cache,
        diet: options.diet,
        cuisine: options.cuisine,
        maxReadyTime: options.maxTime,
        intolerances: options.intolerances,
        type: options.type
      });

      if (options.detail && recipes.length > 0) {
        for (const recipe of recipes) {
          const [detail, instructions] = await Promise.all([
            getRecipeInformation(recipe.id, { apiKey, useCache: options.cache }),
            getRecipeInstructions(recipe.id, { apiKey, useCache: options.cache })
          ]);
          console.log(formatRecipeDetail(detail, instructions));
          console.log("\n" + "=".repeat(60) + "\n");
        }
      } else {
        console.log(formatRecipeList(recipes));
      }
    } catch (error) {
      console.error("Error:", error.message);
      process.exit(1);
    }
  });

program
  .command("detail <id>")
  .description("Get full recipe details by ID")
  .option("--no-cache", "Disable cache for this request")
  .action(async (id, options) => {
    if (!apiKey) {
      console.error("Error: SPOONACULAR_API_KEY not set in .env");
      process.exit(1);
    }

    try {
      const [detail, instructions] = await Promise.all([
        getRecipeInformation(id, { apiKey, useCache: options.cache }),
        getRecipeInstructions(id, { apiKey, useCache: options.cache })
      ]);
      console.log(formatRecipeDetail(detail, instructions));
    } catch (error) {
      console.error("Error:", error.message);
      process.exit(1);
    }
  });

program
  .command("cache")
  .description("Manage cache")
  .action(() => {
    const stats = getCacheStats();
    console.log(`Cache entries: ${stats.total} (valid: ${stats.valid}, expired: ${stats.expired})`);
  });

program
  .command("cache:clear")
  .description("Clear all cached data")
  .action(() => {
    clearCache();
    console.log("Cache cleared.");
  });

program.parse();
