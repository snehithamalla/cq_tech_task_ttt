# Tic Tac Toe

A browser-based Tic Tac Toe game where you play as **X** against the computer (**O**). Game state is saved on the server so you can refresh the page and continue where you left off.

## How to Run

```bash
npm install
npm start
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

## Computer AI Logic

The computer uses a simple **rule-based strategy** with three priority levels, checked in order:

### 1. Win if possible
The computer scans every empty cell and asks: *"If I place O here, do I win?"*
If yes, it plays that cell immediately and wins.

### 2. Block the player
If the computer can't win in one move, it scans every empty cell and asks: *"If the player placed X here, would they win?"*
If yes, it blocks that cell to prevent the player from winning.

### 3. Pick a random empty cell
If neither a winning move nor a blocking move exists, the computer picks a random empty cell.

This strategy means the computer will **always win or block** when it has the chance, but it can still be beaten because it has no deeper planning — it only looks one move ahead.

## Tech Stack

- **Frontend** — plain HTML, CSS, JavaScript
- **Backend** — Node.js + Express
- **Storage** — JSON files saved on the server (`games/` folder)
