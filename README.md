# Recipe Finder

A CLI tool to find recipes by ingredients using the Spoonacular API.

## Features

- Search recipes by ingredients you have on hand
- Get detailed recipe information with instructions
- View nutrition info (calories, macros)
- See missing vs used ingredients
- Offline test suite (no API key required for tests)

## Installation

```bash
git clone https://github.com/JetPilot26/recipe-finder.git
cd recipe-finder
npm install
cp .env.example .env
# Edit .env with your Spoonacular API key
```

## Configuration

Get a free API key from [Spoonacular](https://spoonacular.com/food-api) (150 requests/day free tier).

Create `.env`:
```env
SPOONACULAR_API_KEY=your_api_key_here
```

## Usage

### Search recipes by ingredients

```bash
# Basic search
npm start -- search --ingredients chicken rice broccoli

# More results
npm start -- search --ingredients chicken rice --number 10

# Detailed output with instructions
npm start -- search --ingredients chicken rice --detail
```

### Get full recipe details by ID

```bash
npm start -- detail 716429
```

## Example Output

```
🍽️  Chicken Stir Fry
   ID: 716429 | Ready in: 25 min | Servings: 4
   Used ingredients: 3 | Missing: 1
   Missing: soy sauce
   Also have: garlic, ginger
   👍 245 likes

🍽️  Chicken Fried Rice
   ID: 715538 | Ready in: 30 min | Servings: 4
   Used ingredients: 2 | Missing: 2
   Missing: eggs, green onions
   👍 189 likes
```

With `--detail`:
```
🍽️  Chicken Stir Fry
   ID: 716429 | Ready in: 25 min | Servings: 4
   Source: Food Network | Link available

Description: A quick and easy chicken stir fry with vegetables...

Nutrition (per serving):
   Calories: 350.0 kcal
   Protein: 30.0 g
   Carbohydrates: 25.0 g
   Fat: 15.0 g
   Fiber: 4.0 g
   Sugar: 8.0 g

Ingredients:
   • 2 chicken breasts, sliced
   • 2 cups mixed vegetables
   • 3 tbsp soy sauce
   • 1 tbsp ginger, minced

Instructions:
   1. Heat oil in a large wok over high heat.
   2. Add chicken and stir-fry until cooked through, about 5 minutes.
   3. Add vegetables and stir-fry for 3 minutes.
   4. Add sauce and toss to combine.

Full recipe: https://www.foodnetwork.com/recipes/...
```

## Testing

```bash
npm test
```

Tests run completely offline with mocked API responses.

## Project Structure

```
recipe-finder/
├── src/
│   ├── api.js        # Spoonacular API client
│   ├── cli.js        # CLI entry point (commander)
│   └── format.js     # Output formatting
├── tests/
│   ├── api.test.js   # API tests (mocked fetch)
│   └── format.test.js # Format tests
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## API Reference

### `findRecipesByIngredients(ingredients, options)`

Returns recipes ranked by used ingredients.

Options:
- `number` (default: 5) - Number of results
- `ranking` (default: 2) - 1=maximize used ingredients, 2=minimize missing
- `ignorePantry` (default: true) - Ignore common pantry items

### `getRecipeInformation(id, options)`

Returns full recipe details including nutrition.

### `getRecipeInstructions(id)`

Returns analyzed step-by-step instructions.

## License

ISC