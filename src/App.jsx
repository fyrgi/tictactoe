import { useEffect, useState } from "react";
import "./App.css";
import winningCombinations from "./scripts/matrixCheck.js";

// Set up constants for local storage key, empty board, and default player names
const STORAGE_KEY = "tic-tac-toe-game";
const EMPTY_BOARD = Array(9).fill("");
const DEFAULT_NAMES = { X: "Player X", O: "Player O" };

// Load saved data from local storage, or return default values if none exist
function loadSavedData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return { names: DEFAULT_NAMES, startingPlayer: "X", history: [] };
  }

  try {
    const parsed = JSON.parse(saved);
    const validHistory = Array.isArray(parsed.history)
      && parsed.history.every((game) =>
        game
        && (game.winner === "X" || game.winner === "O" || game.winner === null)
        && (game.starter === "X" || game.starter === "O")
        && typeof game.completedAt === "string"
      );

    if (
      parsed.names
      && typeof parsed.names.X === "string"
      && typeof parsed.names.O === "string"
      && (parsed.startingPlayer === "X" || parsed.startingPlayer === "O")
      && validHistory
    ) {
      return {
        names: parsed.names,
        startingPlayer: parsed.startingPlayer,
        history: parsed.history,
      };
    }

    console.error("Saved Tic Tac Toe data is invalid; starting with a new game.");
  } catch (error) {
    console.error("Could not read saved Tic Tac Toe data.", error);
  }

  return { names: DEFAULT_NAMES, startingPlayer: "X", history: [] };
}

function App() {
  const [savedData] = useState(loadSavedData);
  const [board, setBoard] = useState(EMPTY_BOARD);
  const [currentPlayer, setCurrentPlayer] = useState(savedData.startingPlayer);
  const [currentStarter, setCurrentStarter] = useState(savedData.startingPlayer);
  const [names, setNames] = useState(savedData.names);
  const [history, setHistory] = useState(savedData.history);
  const [result, setResult] = useState(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [resetError, setResetError] = useState("");

  useEffect(() => {
    try {
      if (
        history.length === 0
        && currentStarter === "X"
        && names.X === DEFAULT_NAMES.X
        && names.O === DEFAULT_NAMES.O
      ) {
        localStorage.removeItem(STORAGE_KEY);
        return;
      }

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ names, startingPlayer: currentStarter, history }),
      );
    } catch (error) {
      console.error("Could not save Tic Tac Toe data.", error);
    }
  }, [currentStarter, history, names]);

  function handleSquareClick(index) {
    if (board[index] || result) return;

    const updatedBoard = [...board];
    updatedBoard[index] = currentPlayer;
    setBoard(updatedBoard);

    const winningCombination = winningCombinations.find((combination) =>
      combination.every((square) => updatedBoard[square] === currentPlayer)
    );

    if (winningCombination) {
      setResult({ winner: currentPlayer, combination: winningCombination });
      setHistory((previousHistory) => [
        ...previousHistory,
        {
          winner: currentPlayer,
          starter: currentStarter,
          completedAt: new Date().toISOString(),
        },
      ]);
    } else if (updatedBoard.every(Boolean)) {
      setResult({ winner: null, combination: [] });
      setHistory((previousHistory) => [
        ...previousHistory,
        {
          winner: null,
          starter: currentStarter,
          // date is not useed for the history for now.
          completedAt: new Date().toISOString(),
        },
      ]);
    } else {
      setCurrentPlayer(currentPlayer === "X" ? "O" : "X");
    }
  }

  function startNewGame() {
    const nextStarter = currentStarter === "X" ? "O" : "X";
    setBoard(Array(9).fill(""));
    setCurrentStarter(nextStarter);
    setCurrentPlayer(nextStarter);
    setResult(null);
  }

  function resetAllData() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error("Could not clear saved Tic Tac Toe data.", error);
      setResetError("Could not clear saved game data. Check your browser storage settings.");
      return;
    }

    setBoard(Array(9).fill(""));
    setCurrentPlayer("X");
    setCurrentStarter("X");
    setNames({ ...DEFAULT_NAMES });
    setHistory([]);
    setResult(null);
    setIsHistoryOpen(false);
    setResetError("");
  }

  function updateName(player, name) {
    setNames((previousNames) => ({ ...previousNames, [player]: name }));
  }

  const scoreX = history.filter((game) => game.winner === "X").length;
  const scoreO = history.filter((game) => game.winner === "O").length;
  const draws = history.filter((game) => game.winner === null).length;
  const status = result
    ? result.winner
      ? `${names[result.winner]} wins!`
      : "It's a draw!"
    : `${names[currentPlayer]}'s turn`;
  const lineStart = result?.combination[0];
  const lineEnd = result?.combination[2];

  return (
    <main className="app-shell">
      <header className="page-header">
        <h1>Tic Tac Toe</h1>
        <p className="subtitle">Three in a row takes the round.</p>
      </header>

      <button
        className="history-toggle"
        type="button"
        aria-expanded={isHistoryOpen}
        aria-controls="game-history-panel"
        onClick={() => setIsHistoryOpen((isOpen) => !isOpen)}
      >
        <span>Game history</span>
        <span className="game-count">{history.length}</span>
        <span className={`history-chevron${isHistoryOpen ? " is-open" : ""}`} aria-hidden="true">⌄</span>
      </button>
      <section
        id="game-history-panel"
        className="history-card"
        aria-label="Game history"
        hidden={!isHistoryOpen}
      >
        {history.length === 0 ? (
          <p className="empty-history">Completed games, including draws, will appear here.</p>
        ) : (
          <ol className="history-list">
            <li className="history-header">
              <span className="history-result">Won by</span>
              <span className="history-detail">First turn</span>
            </li>
            {[...history].reverse().map((game, index) => (
              <li key={`${game.completedAt}-${history.length - index}`}>
                <span className={`history-result${game.winner ? "" : " draw-result"}`}>
                  {game.winner ? names[game.winner] : "Draw"} 
                </span> 
                <span className="history-detail">
                  {names[game.starter]} started
                </span>
                {/*<span className="game-completed-at">{game.completedAt}</span>*/}
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="game-card" aria-label="Tic Tac Toe game">
        <div className="player-setup">
          {["X", "O"].map((player) => (
            <label className={`player-field player-${player.toLowerCase()}`} key={player}>
              <span className="player-symbol">{player}</span>
              <span className="visually-hidden">Name for player {player}</span>
              <input
                type="text"
                maxLength={24}
                value={names[player]}
                onChange={(event) => updateName(player, event.target.value)}
                aria-label={`Name for player ${player}`}
              />
            </label>
          ))}
        </div>

        <div className="scoreboard" aria-label="Scores">
          <p><span>{names.X}</span><strong>{scoreX}</strong></p>
          <p><span>{names.O}</span><strong>{scoreO}</strong></p>
          <p><span>Draws</span><strong>{draws}</strong></p>
        </div>

        <p className={`game-status${result?.winner ? " is-winner" : ""}`} aria-live="polite">
          {status}
        </p>

        <div className="board" role="group" aria-label="Game board">
          {board.map((square, index) => (
            <button
              className={`square${square ? ` mark-${square.toLowerCase()}` : ""}`}
              key={index}
              type="button"
              onClick={() => handleSquareClick(index)}
              disabled={Boolean(square) || Boolean(result)}
              aria-label={`Square ${index + 1}${square ? `: ${names[square]}` : ": empty"}`}
            >
              {square}
            </button>
          ))}
          {result?.winner && (
            <svg className="winning-line" viewBox="0 0 300 300" aria-hidden="true">
              <line
                x1={(lineStart % 3) * 100 + 50}
                y1={Math.floor(lineStart / 3) * 100 + 50}
                x2={(lineEnd % 3) * 100 + 50}
                y2={Math.floor(lineEnd / 3) * 100 + 50}
              />
            </svg>
          )}
        </div>

        <button className="new-game-button" type="button" onClick={startNewGame}>
          Next game <span aria-hidden="true">↗</span>
        </button>
        <p className="next-starter">Next game starts with {names[currentStarter]}.</p>
        <button className="reset-button" type="button" onClick={resetAllData}>
          Reset all data
        </button>
        {resetError && <p className="reset-error" role="alert">{resetError}</p>}
      </section>
    </main>
    
  );
}

export default App;
