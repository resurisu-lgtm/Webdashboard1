import {
  GRID_SIZE,
  TICK_MS,
  createInitialState,
  getDirectionFromKey,
  isSamePosition,
  queueDirection,
  tick,
  togglePause,
} from "./snake.js";

const boardElement = document.querySelector("#board");
const scoreElement = document.querySelector("#score");
const messageElement = document.querySelector("#game-message");
const restartButton = document.querySelector("#restart-button");
const pauseButton = document.querySelector("#pause-button");
const controlButtons = document.querySelectorAll("[data-direction]");

let state = createInitialState();
let intervalId = null;

boardElement.style.gridTemplateColumns = `repeat(${GRID_SIZE}, minmax(0, 1fr))`;

function render() {
  scoreElement.textContent = String(state.score);
  messageElement.textContent = getMessage(state.status);
  pauseButton.textContent = state.status === "paused" ? "Resume" : "Pause";

  const cells = [];

  for (let y = 0; y < state.gridSize; y += 1) {
    for (let x = 0; x < state.gridSize; x += 1) {
      const isHead = isSamePosition(state.snake[0], { x, y });
      const isSnake = state.snake.some((part) => part.x === x && part.y === y);
      const isFood = isSamePosition(state.food, { x, y });
      const classNames = ["cell"];

      if (isSnake) {
        classNames.push("snake");
      }

      if (isHead) {
        classNames.push("head");
      }

      if (isFood) {
        classNames.push("food");
      }

      cells.push(`<div class="${classNames.join(" ")}" aria-hidden="true"></div>`);
    }
  }

  boardElement.innerHTML = cells.join("");
}

function getMessage(status) {
  if (status === "ready") {
    return "Use arrow keys or WASD to start.";
  }

  if (status === "paused") {
    return "Game paused. Press Space or Resume to continue.";
  }

  if (status === "over") {
    return "Game over. Press Restart to play again.";
  }

  return "Collect food and avoid the walls or yourself.";
}

function startLoop() {
  stopLoop();
  intervalId = window.setInterval(() => {
    state = tick(state);
    render();

    if (state.status === "over") {
      stopLoop();
    }
  }, TICK_MS);
}

function stopLoop() {
  if (intervalId !== null) {
    window.clearInterval(intervalId);
    intervalId = null;
  }
}

function handleDirection(direction) {
  const previousStatus = state.status;
  state = queueDirection(state, direction);
  render();

  if (previousStatus === "ready" && state.status === "running") {
    startLoop();
  }
}

function restart() {
  state = createInitialState();
  stopLoop();
  render();
}

document.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    state = togglePause(state);

    if (state.status === "paused" || state.status === "over" || state.status === "ready") {
      stopLoop();
    } else if (state.status === "running") {
      startLoop();
    }

    render();
    return;
  }

  const direction = getDirectionFromKey(event.code);

  if (direction) {
    event.preventDefault();
    handleDirection(direction);
  }
});

restartButton.addEventListener("click", restart);

pauseButton.addEventListener("click", () => {
  state = togglePause(state);

  if (state.status === "paused" || state.status === "over" || state.status === "ready") {
    stopLoop();
  } else if (state.status === "running") {
    startLoop();
  }

  render();
});

controlButtons.forEach((button) => {
  button.addEventListener("click", () => {
    handleDirection(button.dataset.direction);
  });
});

render();
