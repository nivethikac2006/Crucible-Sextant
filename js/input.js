export function createInput(canvas, onAction, onRestart) {
  const keys = new Set();
  const mouse = { x: 0, y: 0, down: false };

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    keys.add(k);
    if (k === " " || k === "e") {
      e.preventDefault();
      onAction();
    } else if (k === "r") {
      onRestart();
    }
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.key.toLowerCase());
  });

  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    mouse.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
  });

  canvas.addEventListener("mousedown", () => {
    mouse.down = true;
    onAction();
  });

  window.addEventListener("mouseup", () => {
    mouse.down = false;
  });

  return { keys, mouse };
}
