// Simple Sudoku of the Day – Vanilla JS Version
const root = document.getElementById("root");
let puzzle = [];
let board = [];
let selected = null;
let theme = localStorage.getItem("theme") || "light";
let time = 0;
let running = true;
let streak = parseInt(localStorage.getItem("streak") || "0");
let lastSolved = parseInt(localStorage.getItem("lastSolved") || "0");

function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getTodaySeed() {
  const d = new Date();
  const utc = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return Math.floor(utc / 86400000);
}

function generateSudoku(seed) {
  const rand = mulberry32(seed);
  const puzzle = Array(81).fill(0);
  for (let i = 0; i < 20 + Math.floor(rand() * 20); i++) {
    puzzle[Math.floor(rand() * 81)] = Math.floor(rand() * 9) + 1;
  }
  return puzzle;
}

function render() {
  root.innerHTML = `
    <h1>🧩 Sudoku of the Day</h1>
    <div>
      <button id="themeBtn">${theme === "light" ? "🌙 Dark" : "☀️ Light"}</button>
      <span>⏱️ ${time}s</span>
      <span>🔥 Streak: ${streak}</span>
    </div>
    <div class="board">${board
      .map(
        (val, i) => `
      <div class="cell ${selected === i ? "selected" : ""} ${
    puzzle[i] !== 0 ? "prefilled" : ""
  }" data-idx="${i}">${val || ""}</div>`
      )
      .join("")}
    </div>
    <div class="number-buttons">
      ${Array.from({ length: 9 }, (_, i) => `<button data-num="${i + 1}">${i + 1}</button>`).join("")}
    </div>
    <button id="clearBtn">Clear</button>
    <button id="shareBtn">Share Result</button>
  `;

  document.querySelectorAll(".cell").forEach((cell) =>
    cell.addEventListener("click", () => {
      const idx = parseInt(cell.dataset.idx);
      if (puzzle[idx] === 0) selected = idx;
      render();
    })
  );

  document.querySelectorAll("[data-num]").forEach((btn) =>
    btn.addEventListener("click", () => {
      if (selected != null) {
        board[selected] = parseInt(btn.dataset.num);
        render();
      }
    })
  );

  document.getElementById("clearBtn").onclick = () => {
    if (selected != null) {
      board[selected] = 0;
      render();
    }
  };

  document.getElementById("shareBtn").onclick = () => {
    const today = new Date().toISOString().split("T")[0];
    const text = `🧩 Sudoku of the Day (${today})\n⏱️ Solved in ${time}s\n🔥 Streak: ${streak}`;
    navigator.clipboard.writeText(text);
    alert("Result copied!");
  };

  document.getElementById("themeBtn").onclick = () => {
    theme = theme === "light" ? "dark" : "light";
    localStorage.setItem("theme", theme);
    document.body.className = theme === "dark" ? "dark" : "";
    render();
  };
}

function isSolved() {
  return board.every((v) => v !== 0);
}

setInterval(() => {
  if (running) {
    time++;
    render();
    if (isSolved()) {
      running = false;
      const todaySeed = getTodaySeed();
      if (lastSolved !== todaySeed) {
        streak++;
        localStorage.setItem("streak", streak);
        localStorage.setItem("lastSolved", todaySeed);
      }
      alert("🎉 Completed in " + time + "s! Streak: " + streak);
    }
  }
}, 1000);

function init() {
  puzzle = generateSudoku(getTodaySeed());
  board = [...puzzle];
  document.body.className = theme === "dark" ? "dark" : "";
  render();
}
init();
