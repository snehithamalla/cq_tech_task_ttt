const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();

app.use(express.json());
app.use(express.static(__dirname));

const GAMES_DIR = process.env.VERCEL
  ? path.join("/tmp", "games")
  : path.join(__dirname, "games");

if (!fs.existsSync(GAMES_DIR)) {
  fs.mkdirSync(GAMES_DIR, { recursive: true });
}

function getGamePath(gameId) {
  return path.join(GAMES_DIR, `${gameId}.json`);
}

function createNewGame(gameId) {
  const game = {
    gameId,
    board: ["", "", "", "", "", "", "", "", ""],
    turn: "X",
    status: "ongoing"
  };
  fs.writeFileSync(getGamePath(gameId), JSON.stringify(game, null, 2));
  return game;
}

// Create a new game
app.post("/api/game", (req, res) => {
  try {
    const gameId = Date.now().toString();
    const game = createNewGame(gameId);
    res.json(game);
  } catch (error) {
    res.status(500).json({ message: "Unable to create game" });
  }
});

// Load an existing game
app.get("/api/game/:id", (req, res) => {
  try {
    const filePath = getGamePath(req.params.id);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "Game not found" });
    }

    const game = JSON.parse(fs.readFileSync(filePath));
    res.json(game);
  } catch (error) {
    res.status(500).json({ message: "Unable to load game" });
  }
});

// Save game state
app.post("/api/game/:id/save", (req, res) => {
  try {
    fs.writeFileSync(getGamePath(req.params.id), JSON.stringify(req.body, null, 2));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to save game" });
  }
});

// Restart a game
app.post("/api/game/:id/restart", (req, res) => {
  try {
    const game = createNewGame(req.params.id);
    res.json(game);
  } catch (error) {
    res.status(500).json({ message: "Unable to restart game" });
  }
});

if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
