let gameId;
let board = [];
let gameOver = false;
let turn = "X";
let winningCells = [];

const boardElement = document.getElementById("board");
const statusText = document.getElementById("status");
const restartBtn = document.getElementById("restartBtn");

const winPatterns = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

window.onload = async () => {
  try {
    gameId = localStorage.getItem("gameId");

    if (!gameId) {
      const response = await fetch("/api/game", { method: "POST" });
      if (!response.ok) throw new Error();

      const game = await response.json();
      gameId = game.gameId;
      localStorage.setItem("gameId", gameId);
      loadGame(game);
    } else {
      const response = await fetch(`/api/game/${gameId}`);
      if (!response.ok) throw new Error();

      const game = await response.json();
      loadGame(game);
    }
  } catch (error) {
    statusText.textContent = "Unable to load game.";
  }
};

function loadGame(game) {
  board = game.board;
  turn = game.turn;
  gameOver = game.status !== "ongoing";

  if (game.status === "player_won") {
    statusText.textContent = "You Win!";
    winningCells = getWinningPattern("X");
  } else if (game.status === "computer_won") {
    statusText.textContent = "Computer Wins!";
    winningCells = getWinningPattern("O");
  } else if (game.status === "draw") {
    statusText.textContent = "Draw!";
  } else {
    statusText.textContent = "";
  }

  renderBoard();
}

function renderBoard() {
  boardElement.innerHTML = "";

  board.forEach((value, index) => {
    const button = document.createElement("button");
    button.classList.add("cell");

    if (winningCells.includes(index)) {
      button.classList.add("winning");
    }

    button.textContent = value;
    button.addEventListener("click", () => humanMove(index));
    boardElement.appendChild(button);
  });
}

function checkWinner(player) {
  return winPatterns.some(pattern => pattern.every(i => board[i] === player));
}

function getWinningPattern(player) {
  return winPatterns.find(p => p.every(i => board[i] === player)) || [];
}

function isDraw() {
  return board.every(cell => cell !== "");
}

function findWinningMove(player) {
  for (let i = 0; i < 9; i++) {
    if (board[i] === "") {
      board[i] = player;
      if (checkWinner(player)) {
        board[i] = "";
        return i;
      }
      board[i] = "";
    }
  }
  return null;
}

function computerMove() {
  let move = findWinningMove("O");
  if (move === null) move = findWinningMove("X");

  if (move === null) {
    const emptyCells = [];
    for (let i = 0; i < 9; i++) {
      if (board[i] === "") emptyCells.push(i);
    }
    move = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  }

  board[move] = "O";
  turn = "X";
}

async function saveGame(status = "ongoing") {
  try {
    const response = await fetch(`/api/game/${gameId}/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gameId, board, turn, status })
    });
    if (!response.ok) throw new Error();
  } catch (error) {
    statusText.textContent = "Failed to save game.";
  }
}

async function humanMove(index) {
  if (board[index] !== "" || gameOver || turn !== "X") return;

  board[index] = "X";
  turn = "O";

  if (checkWinner("X")) {
    gameOver = true;
    statusText.textContent = "You Win!";
    winningCells = getWinningPattern("X");
    await saveGame("player_won");
    renderBoard();
    return;
  }

  if (isDraw()) {
    gameOver = true;
    statusText.textContent = "Draw!";
    await saveGame("draw");
    renderBoard();
    return;
  }

  computerMove();

  if (checkWinner("O")) {
    gameOver = true;
    statusText.textContent = "Computer Wins!";
    winningCells = getWinningPattern("O");
    await saveGame("computer_won");
  } else if (isDraw()) {
    gameOver = true;
    statusText.textContent = "Draw!";
    await saveGame("draw");
  } else {
    await saveGame("ongoing");
  }

  renderBoard();
}

restartBtn.addEventListener("click", async () => {
  try {
    await saveGame("archived");

    const response = await fetch(`/api/game/${gameId}/restart`, { method: "POST" });
    if (!response.ok) throw new Error();

    const game = await response.json();
    board = game.board;
    turn = "X";
    gameOver = false;
    winningCells = [];
    statusText.textContent = "";
    renderBoard();
  } catch (error) {
    statusText.textContent = "Restart failed.";
  }
});
