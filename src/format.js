export function formatRecipeSummary(recipe) {
  const lines = [
    `🍽️  ${recipe.title}`,
    `   ID: ${recipe.id} | Ready in: ${recipe.readyInMinutes} min | Servings: ${recipe.servings}`,
    `   Used ingredients: ${recipe.usedIngredientCount} | Missing: ${recipe.missedIngredientCount}`
  ];

  if (recipe.missedIngredients?.length) {
    lines.push(`   Missing: ${recipe.missedIngredients.map(i => i.name).join(", ")}`);
  }
  if (recipe.unusedIngredients?.length) {
    lines.push(`   Also have: ${recipe.unusedIngredients.map(i => i.name).join(", ")}`);
  }
  if (recipe.likes) {
    lines.push(`   👍 ${recipe.likes} likes`);
  }
  return lines.join("\n");
}

export function formatRecipeDetail(recipe, instructions = []) {
  const lines = [
    `🍽️  ${recipe.title}`,
    `   ID: ${recipe.id} | Ready in: ${recipe.readyInMinutes} min | Servings: ${recipe.servings}`,
    `   Source: ${recipe.sourceName || "Unknown"} | ${recipe.sourceUrl ? "Link available" : "No link"}`,
    ""
  ];

  if (recipe.summary) {
    const cleanSummary = recipe.summary.replace(/<[^>]*>/g, "").slice(0, 300);
    lines.push(`Description: ${cleanSummary}...`);
    lines.push("");
  }

  if (recipe.nutrition?.nutrients) {
    const macros = recipe.nutrition.nutrients.filter(n =>
      ["Calories", "Protein", "Carbohydrates", "Fat", "Fiber", "Sugar"].includes(n.name)
    );
    if (macros.length) {
      lines.push("Nutrition (per serving):");
      macros.forEach(n => lines.push(`   ${n.name}: ${n.amount.toFixed(1)} ${n.unit}`));
      lines.push("");
    }
  }

  lines.push("Ingredients:");
  recipe.extendedIngredients?.forEach(ing => {
    const original = ing.original || `${ing.amount} ${ing.unit} ${ing.name}`;
    lines.push(`   • ${original}`);
  });
  lines.push("");

  if (instructions.length > 0 && instructions[0]?.steps?.length) {
    lines.push("Instructions:");
    instructions[0].steps.forEach((step, i) => {
      lines.push(`   ${i + 1}. ${step.step}`);
    });
    lines.push("");
  }

  if (recipe.sourceUrl) {
    lines.push(`Full recipe: ${recipe.sourceUrl}`);
  }

  return lines.join("\n");
}

export function formatRecipeList(recipes) {
  if (!recipes.length) {
    return "No recipes found with those ingredients.";
  }
  return recipes.map((r, i) => `${i + 1}. ${formatRecipeSummary(r)}`).join("\n\n");
}