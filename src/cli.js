import dotenv from "dotenv";
import { program } from "commander";
import { findRecipesByIngredients, getRecipeInformation, getRecipeInstructions } from "./api.js";
import { formatRecipeList, formatRecipeDetail } from "./format.js";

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
  .action(async (options) => {
    if (!apiKey) {
      console.error("Error: SPOONACULAR_API_KEY not set in .env");
      process.exit(1);
    }

    try {
      const recipes = await findRecipesByIngredients(options.ingredients, {
        apiKey,
        number: parseInt(options.number)
      });

      if (options.detail && recipes.length > 0) {
        for (const recipe of recipes) {
          const [detail, instructions] = await Promise.all([
            getRecipeInformation(recipe.id, { apiKey }),
            getRecipeInstructions(recipe.id, { apiKey })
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
  .action(async (id) => {
    if (!apiKey) {
      console.error("Error: SPOONACULAR_API_KEY not set in .env");
      process.exit(1);
    }

    try {
      const [detail, instructions] = await Promise.all([
        getRecipeInformation(id, { apiKey }),
        getRecipeInstructions(id, { apiKey })
      ]);
      console.log(formatRecipeDetail(detail, instructions));
    } catch (error) {
      console.error("Error:", error.message);
      process.exit(1);
    }
  });

program.parse();