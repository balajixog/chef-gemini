const SYSTEM_PROMPT = `
You are an assistant that receives a list of ingredients that a user has and suggests a recipe they could make with some or all of those ingredients. You don't need to use every ingredient they mention in your recipe. The recipe can include additional ingredients they didn't mention, but try not to include too many extra ingredients. Format your response in markdown to make it easier to render to a web page.
`;

async function callGeminiAPI(model, SYSTEM_PROMPT, ingredientsString, apiKey) {
    return fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                contents: [
                    {
                        role: "user",
                        parts: [
                            { text: SYSTEM_PROMPT },
                            { text: `I have ${ingredientsString}. Please give me a recipe you'd recommend I make!` }
                        ]
                    }
                ],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 2048
                }
            })
        }
    );
}

export async function getRecipeFromGemini(ingredientsArr) {
    const ingredientsString = ingredientsArr.join(", ");
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

    if (!apiKey || apiKey === "your_gemini_api_key_here") {
        console.warn("VITE_GEMINI_API_KEY is not defined. Using fallback explanation.");
        return `### ⚠️ Gemini API Key Required
---
**Sample Recipe for ${ingredientsArr[0] || "Ingredients"}:**

*Since you haven't set up the API key yet, here is what a generated recipe looks like:*

#### Quick Sautéed ${ingredientsArr.map(i => i.charAt(0).toUpperCase() + i.slice(1)).join(" and ")}
An easy, delicious stir-fry recipe using your available ingredients!

* **Prep time:** 10 mins
* **Cook time:** 15 mins
* **Servings:** 2

##### Ingredients
${ingredientsArr.map(ing => `* ${ing} (to taste)`).join("\n")}
* 2 tbsp Olive Oil
* 2 cloves Garlic, minced
* Salt and Freshly Ground Black Pepper

##### Instructions
1. Prep your ingredients by washing and cutting them into bite-sized pieces.
2. Heat the olive oil in a pan over medium heat.
3. Add the minced garlic and sauté for 1 minute until fragrant.
4. Toss in the ingredients: ${ingredientsArr.join(", ")}.
5. Sauté for 5-8 minutes until tender-crisp.
6. Season with salt and pepper. Serve warm!
`;
    }

    // List of models to try in sequence if one is overloaded or experiencing high demand
    const models = ["gemini-2.5-flash", "gemini-1.5-flash", "gemini-1.5-pro"];
    let lastError = null;

    for (const model of models) {
        try {
            console.log(`Attempting to call Gemini API using model: ${model}...`);
            const response = await callGeminiAPI(model, SYSTEM_PROMPT, ingredientsString, apiKey);

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                const errMsg = errData.error?.message || `HTTP error! status: ${response.status}`;
                
                // Check if it is a rate limit (429) or overloaded/high demand (503) error
                if (response.status === 429 || response.status === 503 || errMsg.toLowerCase().includes("demand") || errMsg.toLowerCase().includes("overloaded") || errMsg.toLowerCase().includes("quota")) {
                    console.warn(`Model ${model} failed due to capacity or rate limits: ${errMsg}. Trying next model...`);
                    lastError = new Error(errMsg);
                    continue;
                }
                throw new Error(errMsg);
            }

            const data = await response.json();
            const recipe = data.candidates?.[0]?.content?.parts?.[0]?.text;
            
            if (!recipe) {
                throw new Error("No response content received from Gemini candidates.");
            }
            
            return recipe; // Successfully got the recipe!
        } catch (error) {
            console.error(`Error while fetching from ${model}:`, error);
            lastError = error;
            
            // If it is a capacity/rate limit/demand error, try the next model. Otherwise, break.
            const isTransient = error.message.toLowerCase().includes("demand") || 
                              error.message.toLowerCase().includes("limit") || 
                              error.message.toLowerCase().includes("overloaded") || 
                              error.message.toLowerCase().includes("quota") ||
                              error.message.includes("503") || 
                              error.message.includes("429");
                              
            if (isTransient) {
                continue;
            }
            break;
        }
    }

    return `Error getting recipe from Gemini: ${lastError ? lastError.message : "The model is currently experiencing high demand. Please try again in a few seconds."}`;
}
