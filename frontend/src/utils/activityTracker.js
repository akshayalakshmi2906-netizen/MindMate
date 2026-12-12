
const STORAGE_KEY = "mindmate-activity-history";

export const saveActivityResult = (
  module,
  game,
  score,
  total
) => {
  const history = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "[]"
  );

  const activity = {
    id: Date.now(),
    module,
    game,
    score,
    total,
    completed: true,
    date: new Date().toISOString()
  };

  history.push(activity);

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(history)
  );

  window.dispatchEvent(
    new Event("mindmate-history-updated")
  );
};

export const getActivityHistory = () => {
  return JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "[]"
  );
};
