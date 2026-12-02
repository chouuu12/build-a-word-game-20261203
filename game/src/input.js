// Wordmeld keyboard input: letters type into the next tile, Backspace erases,
// Enter / Space advances past a feedback panel. Mouse input lives on the buttons.
export function attachKeyboard(handlers) {
  const onKey = (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (/^[a-zA-Z]$/.test(key)) {
      event.preventDefault();
      handlers.onLetter(key.toLowerCase());
    } else if (key === "Backspace") {
      event.preventDefault();
      handlers.onErase();
    } else if (key === "Enter" || key === " ") {
      if (handlers.onAdvance()) event.preventDefault();
    }
  };
  window.addEventListener("keydown", onKey);
  return () => window.removeEventListener("keydown", onKey);
}
