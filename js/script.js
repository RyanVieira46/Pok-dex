const container = document.getElementById('pokedex-container');
const searchInput = document.getElementById('pokemonSearch');

// 1. Lista manual para garantir que o seu Bulbasaur apareça primeiro e rápido
const localPokemons = [
    { 
        id: 1, 
        name: "Bulbasaur", 
        types: [{type: {name: "grass"}}, {type: {name: "poison"}}], 
        isLocal: true 
    }
];

async function fetchPokemons() {
    try {
        // Primeiro, renderizamos o que temos localmente
        renderCards(localPokemons);

        // Buscamos o restante (do 2 ao 151)
        const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=150&offset=1');
        const data = await response.json();
        
        const pokemonPromises = data.results.map(async (pokemon) => {
            const res = await fetch(pokemon.url);
            return await res.json();
        });

        const apiPokemons = await Promise.all(pokemonPromises);
        
        // Juntamos o seu local com os da API
        const allPokemons = [...localPokemons, ...apiPokemons];
        renderCards(allPokemons);

        // Filtro de busca
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const filtered = allPokemons.filter(p => 
                p.name.toLowerCase().includes(term) || p.id.toString().includes(term)
            );
            renderCards(filtered);
        });

    } catch (error) {
        console.error("Erro ao carregar Pokémons:", error);
        // Se a internet cair, pelo menos o Bulbasaur local aparece
        renderCards(localPokemons);
    }
}

function renderCards(list) {
    container.innerHTML = '';
    
    list.forEach(poke => {
        const card = document.createElement('div');
        card.className = 'pokemon-card';

        // Lógica de Imagem corrigida
        let imageUrl;
        if (poke.id === 1) {
            imageUrl = 'imagens/bullbasaur.png'; // Sua imagem local
        } else {
            // Imagem oficial da API para os outros
            imageUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${poke.id}.png`;
        }

        const typesHTML = poke.types.map(t => 
            `<span class="type-badge ${t.type.name}">${t.type.name}</span>`
        ).join('');

        const formattedId = poke.id.toString().padStart(4, '0');

        card.innerHTML = `
            <img src="${imageUrl}" alt="${poke.name}" onerror="this.src='imagens/pokebola_1.png'">
            <span class="info">#${formattedId} ${poke.name.charAt(0).toUpperCase() + poke.name.slice(1)}</span>
            <div class="types">${typesHTML}</div>
        `;
        container.appendChild(card);
    });
}

fetchPokemons();