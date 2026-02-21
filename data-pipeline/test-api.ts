import axios from 'axios';

export interface Player {
    player: {
        id: number;
        name: string;
        firstname?: string;
        lastname?: string;
        photo?: string;
        nationality?: string;
    };
    statistics?: any[];
}

const API_FOOTBALL_KEY = import.meta.env.VITE_API_FOOTBALL_KEY;
const API_BASE = import.meta.env.DEV ? '/api-football' : 'https://v3.football.api-sports.io';
const API_URL = `${API_BASE}/players`;

const getApiConfig = () => ({
    headers: {
        'x-apisports-key': API_FOOTBALL_KEY
    }
});

async function fetchPlayers(page: number = 1): Promise<Player[]> {
    console.log(`Anfrage an: ${API_URL} (Seite ${page})`);
    
    if (!API_FOOTBALL_KEY) {
        console.error("API Key fehlt! Prüfe deine .env Datei auf VITE_API_FOOTBALL_KEY");
        return [];
    }

    try {
        const response = await axios.get(API_URL, {
            ...getApiConfig(),
            params: {
                page: page,
                season: 2025
            },
        });

        return response.data.response || []; 
    } catch (error) {
        console.error('Fehler beim Abrufen der Spieler:', error);
        throw error;
    }
}

async function searchPlayers(searchQuery: string): Promise<Player[]> {
    console.log(`Suche nach Spieler: ${searchQuery}`);
    
    if (!API_FOOTBALL_KEY) {
        console.error("API Key fehlt!");
        return [];
    }

    if (!searchQuery || searchQuery.trim() === '') {
        return [];
    }

    try {
        const leagues = [
            // 39
            // , 
            78
            // , 
            // 140
            // , 
            // 135
            // , 
            // 61
        ];
        const responses = await Promise.all(
            leagues.map((league) =>
                axios.get(API_URL, {
                    ...getApiConfig(),
                    params: {
                        search: searchQuery,
                        league
                    }
                })
            )
        );

        const combined = responses.flatMap((response) => response.data.response || []);
        const unique = Array.from(
            new Map(combined.map((player) => [player.player.id, player])).values()
        );

        console.log('Results:', unique);

        return unique;
    } catch (error) {
        console.error('Fehler beim Suchen der Spieler:', error);
        throw error;
    }
}

export { fetchPlayers, searchPlayers };
