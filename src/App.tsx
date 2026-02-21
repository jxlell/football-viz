import { useState, useEffect } from "react";
import "./App.css";
import { searchPlayers } from "../data-pipeline/test-api";
import type { Player } from "../data-pipeline/test-api";

const decodeHtmlEntities = (value: string) => {
  const textarea = document.createElement("textarea");
  textarea.innerHTML = value;
  return textarea.value;
};

function App() {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<Player[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

  // Live-Suche bei jeder Tastatureingabe
  useEffect(() => {
    const trimmed = search.trim();
    if (trimmed.length < 3) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    
    // Simuliere API-Call Verzögerung
    const timer = setTimeout(() => {
      performSearch(trimmed);
      setIsSearching(false);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  const performSearch = async (query: string) => {
    console.log("Searching for:", query);
    setError(null);
    
    try {
      const players = await searchPlayers(query);
      setResults(players);
    } catch (err) {
      console.error('Search Error:', err);
      setError('Search Error');
      setResults([]);
    }
  };

  return (
    <div className="app-container">
      <div className="search-box">
        <h1>Live Suche</h1>
        <div className="search-input-wrapper">
          <input
            type="text"
            placeholder="Search for players..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
        </div>
        
        {isSearching && search && (
          <div className="search-status">Suche läuft...</div>
        )}
        
        {error && (
          <div className="error-message">{error}</div>
        )}
        
        {!isSearching && !error && search && results.length > 0 && (
          <div className="search-results">
            <div className="results-header">
              {results.length} Ergebnis{results.length !== 1 ? "se" : ""} gefunden
            </div>
            <ul className="results-list">
              {results.map((result) => (
                <li 
                  key={result.player.id} 
                  className="result-item"
                  onClick={() => {
                    console.log('Selected Player Statistics:', result.statistics);
                    setSelectedPlayer(result);
                  }}
                >
                  <div className="player-info">
                    {result.player.photo && (
                      <img 
                        src={result.player.photo} 
                        alt={result.player.name}
                        className="player-image"
                      />
                    )}
                    <div className="player-name">
                      {decodeHtmlEntities(result.player.name)}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
        
        {!isSearching && !error && search && results.length === 0 && (
          <div className="no-results">Keine Ergebnisse gefunden</div>
        )}
        
        {selectedPlayer && (
          <>
            <div 
              className="backdrop" 
              onClick={() => setSelectedPlayer(null)}
            />
            <div className="player-details">
              <button 
                className="close-button" 
                onClick={() => setSelectedPlayer(null)}
              >
                ×
              </button>
              <div className="player-details-header">
                {selectedPlayer.player.photo && (
                  <img 
                    src={selectedPlayer.player.photo} 
                    alt={selectedPlayer.player.name}
                    className="player-details-image"
                  />
                )}
                <div>
                  <h2>{decodeHtmlEntities(selectedPlayer.player.name)}</h2>
                  <p className="player-nationality">
                    {selectedPlayer.player.nationality
                      ? decodeHtmlEntities(selectedPlayer.player.nationality)
                      : ""}
                  </p>
                </div>
              </div>
              <div className="player-stats">
                <h3>Statistiken Saison 2025/26</h3>
                {selectedPlayer.statistics && selectedPlayer.statistics.length > 0 ? (
                  (() => {
                    const currentSeasonStats = selectedPlayer.statistics.filter(
                      stat => stat.league?.season === 2025
                    );
                    
                    if (currentSeasonStats.length === 0) {
                      return <p className="no-stats">Keine Statistiken für die aktuelle Saison verfügbar</p>;
                    }
                    
                    return currentSeasonStats.map((stat, index) => (
                      <div key={index} className="stat-item">
                        <div className="stat-row">
                          <span className="stat-label">Tore:</span>
                          <span className="stat-value">{stat.goals?.total || 0}</span>
                        </div>
                        <div className="stat-row">
                          <span className="stat-label">Assists:</span>
                          <span className="stat-value">{stat.goals?.assists || 0}</span>
                        </div>
                        <div className="stat-row">
                          <span className="stat-label">Spiele:</span>
                          <span className="stat-value">{stat.games?.appearences || 0}</span>
                        </div>
                      </div>
                    ));
                  })()
                ) : (
                  <p className="no-stats">Keine Statistiken verfügbar</p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
