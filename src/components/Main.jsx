import React, { useRef } from "react";
import IngredientsList from "./IngredientsList";
import ClaudeRecipe from "./ClaudeRecipe";
import './index.css'
export default function Main(){
    const [ingredients,setIngredients]=React.useState([])
    const recipeSection =useRef(null)
    const [recipeShown, setRecipeShown] = React.useState(false)
        const [recipe, setRecipe] = React.useState("")    //not correctly coded 
    React.useEffect(() => {
        if (recipeShown !== "" && recipeSection.current !== null) {
            // recipeSection.current.scrollIntoView({behavior: "smooth"})  //one to scroll but iframe bug to move fast
            const yCoord = recipeSection.current.getBoundingClientRect().top + window.scrollY  // another way
            window.scroll({
                top: yCoord,
                behavior: "smooth" 
            })
        }
    }, [recipeShown])
    const ingredientElements=ingredients.map(ingredient=>(
        <li key={ingredient}>{ingredient}</li>
    ))
    
    
    function toggleRecipeShown() {
        setRecipeShown(prevShown => !prevShown)
    }
     async function getRecipe() {
        const recipeMarkdown = await getRecipeFromChefClaude(ingredients) //api not corrctly seted it stop in behalf
        setRecipe(recipeMarkdown)
    }
    function addIngredients(formData){
        const newIngredient = formData.get("ingredient")
        setIngredients(prevIngredients => [...prevIngredients, newIngredient])
        console.log("Ingredients submitted")
    }
    return( 
        <main>
            <form action={addIngredients} className="add-ingredient-form">
                <input type="text" placeholder="e.g. onion"  aria-label="Add ingredient" name="ingredient" />
                <button type="submit" >Add ingredient</button>
            </form>
           {ingredients.length > 0 && <IngredientsList ref={recipeSection} ingredients={ingredients} getRecipe={getRecipe} ingredientElements={ingredientElements} toggleRecipeShown={toggleRecipeShown} />}
           
             {recipeShown && <ClaudeRecipe recipe={recipe} />}
        </main>
    )
}

// import React from "react";
// import IngredientsList from "./IngredientsList";
// import './index.css';
// import { getRecipeSmart } from "./api";
// import ReactMarkdown from "react-markdown";

// export default function Main() {
//     const [ingredients, setIngredients] = React.useState([]);
//     const [recipe, setRecipe] = React.useState("");
//     const [loading, setLoading] = React.useState(false);

//     function addIngredients(formData) {
//         const newIngredient = formData.get("ingredient").trim();
//         if (newIngredient && !ingredients.includes(newIngredient)) {
//             setIngredients(prev => [...prev, newIngredient]);
//         }
//     }

//     async function getRecipe() {
//         if (ingredients.length === 0) return;
//         setLoading(true);
//         const result = await getRecipeSmart(ingredients);
//         console.log("Recipe from API:", result);
//         setRecipe(result);
//         setLoading(false);
//     }

//     return (
//         <main>
//             <form
//                 action={addIngredients}
//                 className="add-ingredient-form"
//             >
//                 <input
//                     type="text"
//                     placeholder="e.g. onion"
//                     aria-label="Add ingredient"
//                     name="ingredient"
//                 />
//                 <button type="submit">Add ingredient</button>
//             </form>

//             {ingredients.length > 4 && (
//                 <>
//                     <IngredientsList ingredients={ingredients} />
//                     <button onClick={getRecipe}>
//                         {loading ? "Loading Recipe..." : "Get Recipe"}
//                     </button>
//                 </>
//             )}

//             {recipe && (
//                 <section className="recipe-section">
//                     <h2>Recipe Suggestion:</h2>
//                     <ReactMarkdown>{recipe}</ReactMarkdown>
//                 </section>
//             )}
//         </main>
//     );
// }
