
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const recipeContainer = document.getElementById('recipe-container');

// --- NEW: LOCAL STORAGE HELPER FUNCTIONS ---
function getFavorites() {
    // Look in the backpack. If it's empty, return an empty array.
    const saved = localStorage.getItem('myFavorites');
    return saved ? JSON.parse(saved) : [];
}

function toggleFavorite(recipeId, btnElement) {
    let favorites = getFavorites();
    
    if (favorites.includes(recipeId)) {
        // If it's already saved, remove it
        favorites = favorites.filter(id => id !== recipeId);
        btnElement.innerText = '🤍'; 
    } else {
        // If it's not saved, add it
        favorites.push(recipeId);
        btnElement.innerText = '❤️';
    }
    
    // Save the updated array back to the backpack
    localStorage.setItem('myFavorites', JSON.stringify(favorites));
}

async function searchRecipes() {
    const query = searchInput.value;
    if (!query) return;

    const checkboxes = document.querySelectorAll('input[name="diet"]:checked');
    const diets = Array.from(checkboxes).map(box => box.value).join(',');

    let url = `https://api.spoonacular.com/recipes/complexSearch?apiKey=${API_KEY}&query=${query}&addRecipeInformation=true`;
    if (diets) url += `&diet=${diets}`;

    try {
        // --- NEW: LOADING STATE ---
        recipeContainer.innerHTML = '<p class="status-msg">Loading delicious recipes...</p>';

        const response = await fetch(url);
        const data = await response.json();
        
        // --- NEW: ERROR / EMPTY STATE ---
        if (data.results.length === 0) {
            recipeContainer.innerHTML = `<p class="status-msg error">No recipes found for "${query}". Try searching for something else!</p>`;
            return; // Stop the function here
        }

        displayRecipes(data.results); 

    } catch (error) {
        // --- NEW: NETWORK ERROR STATE ---
        recipeContainer.innerHTML = '<p class="status-msg error">Oops! Network error. Please try again later.</p>';
        console.error(error);
    }
}

function displayRecipes(recipes) {
    recipeContainer.innerHTML = ''; 
    const favorites = getFavorites();

    recipes.forEach(recipe => {
        const card = document.createElement('article');
        card.classList.add('recipe-card');

        // Check if this specific recipe ID is in the saved favorites array
        const isSaved = favorites.includes(recipe.id);
        const heartIcon = isSaved ? '❤️' : '🤍';

        card.innerHTML = `
            <div class="img-container">
                <a href="${recipe.sourceUrl}" target="_blank" rel="noopener noreferrer">
                    <img src="${recipe.image}" alt="${recipe.title}">
                </a>
                <button class="fav-btn" data-id="${recipe.id}">${heartIcon}</button>
            </div>
            <div class="card-content">
                <a href="${recipe.sourceUrl}" target="_blank" rel="noopener noreferrer" class="recipe-link">
                    <h3>${recipe.title}</h3>
                </a>
                <p>Ready in ${recipe.readyInMinutes} minutes</p>
            </div>
        `;

        // Add a click listener to the heart button created
        const favBtn = card.querySelector('.fav-btn');
        favBtn.addEventListener('click', () => toggleFavorite(recipe.id, favBtn));

        recipeContainer.appendChild(card);
    });
}

searchBtn.addEventListener('click', searchRecipes);