export const GRID_SIZE = 16;
export const TICK_MS = 140;

export const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const DIRECTION_KEYS = new Map([
  ["ArrowUp", "up"],
  ["KeyW", "up"],
  ["ArrowDown", "down"],
  ["KeyS", "down"],
  ["ArrowLeft", "left"],
  ["KeyA", "left"],
  ["ArrowRight", "right"],
  ["KeyD", "right"],
]);

export function getDirectionFromKey(code) {
  return DIRECTION_KEYS.get(code) ?? null;
}

export function createInitialState(random = Math.random) {
  const snake = [
    { x: 7, y: 8 },
    { x: 6, y: 8 },
    { x: 5, y: 8 },
  ];

  return {
    gridSize: GRID_SIZE,
    snake,
    direction: "right",
    queuedDirection: "right",
    food: getRandomFreeCell(GRID_SIZE, snake, random),
    score: 0,
    status: "ready",
  };
}

export function queueDirection(state, nextDirection) {
  if (!DIRECTIONS[nextDirection]) {
    return state;
  }

  if (isOppositeDirection(state.direction, nextDirection) && state.snake.length > 1) {
    return state;
  }

  return {
    ...state,
    queuedDirection: nextDirection,
    status: state.status === "ready" ? "running" : state.status,
  };
}

export function togglePause(state) {
  if (state.status === "over" || state.status === "ready") {
    return state;
  }

  return {
    ...state,
    status: state.status === "paused" ? "running" : "paused",
  };
}

export function tick(state, random = Math.random) {
  if (state.status === "ready" || state.status === "paused" || state.status === "over") {
    return state;
  }

  const direction = state.queuedDirection;
  const head = state.snake[0];
  const nextHead = {
    x: head.x + DIRECTIONS[direction].x,
    y: head.y + DIRECTIONS[direction].y,
  };

  const ateFood = isSamePosition(nextHead, state.food);
  const persistentBody = ateFood ? state.snake : state.snake.slice(0, -1);

  if (isOutOfBounds(nextHead, state.gridSize) || persistentBody.some((part) => isSamePosition(part, nextHead))) {
    return {
      ...state,
      direction,
      queuedDirection: direction,
      status: "over",
    };
  }

  const snake = [nextHead, ...persistentBody];

  return {
    ...state,
    snake,
    direction,
    queuedDirection: direction,
    food: ateFood ? getRandomFreeCell(state.gridSize, snake, random) : state.food,
    score: ateFood ? state.score + 1 : state.score,
    status: "running",
  };
}

export function getRandomFreeCell(gridSize, snake, random = Math.random) {
  const freeCells = [];

  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      if (!snake.some((part) => part.x === x && part.y === y)) {
        freeCells.push({ x, y });
      }
    }
  }

  if (freeCells.length === 0) {
    return null;
  }

  const index = Math.floor(random() * freeCells.length);
  return freeCells[index];
}

export function isSamePosition(a, b) {
  return Boolean(a && b) && a.x === b.x && a.y === b.y;
}

export function isOutOfBounds(position, gridSize) {
  return (
    position.x < 0 ||
    position.y < 0 ||
    position.x >= gridSize ||
    position.y >= gridSize
  );
}

export function isOppositeDirection(current, next) {
  return (
    (current === "up" && next === "down") ||
    (current === "down" && next === "up") ||
    (current === "left" && next === "right") ||
    (current === "right" && next === "left")
  );
}
