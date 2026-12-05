// 學習進度與勾選狀態，只存在目前瀏覽器的 localStorage。
import { lessonIds } from './chapters.js?v=3bbca0cd3c';

const PROGRESS_KEY = 'measure-guide-progress';
const CHECKLIST_KEY = 'measure-guide-checklist';
const EXERCISE_KEY = 'measure-guide-exercises';

export const completed = new Set();
export const checklistState = {};
export const solvedExercises = {};

try {
  const data = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]');
  if (Array.isArray(data)) data.filter((x) => lessonIds.includes(x)).forEach((x) => completed.add(x));
} catch {}

try {
  const data = JSON.parse(localStorage.getItem(CHECKLIST_KEY) || '{}');
  if (data && typeof data === 'object' && !Array.isArray(data)) Object.assign(checklistState, data);
} catch {}

try {
  const data = JSON.parse(localStorage.getItem(EXERCISE_KEY) || '{}');
  if (data && typeof data === 'object' && !Array.isArray(data)) Object.assign(solvedExercises, data);
} catch {}

export function persistExercises() {
  try {
    localStorage.setItem(EXERCISE_KEY, JSON.stringify(solvedExercises));
    return true;
  } catch {
    return false;
  }
}

export function persistProgress() {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify([...completed]));
    return true;
  } catch {
    return false;
  }
}

export function persistChecklist() {
  try {
    localStorage.setItem(CHECKLIST_KEY, JSON.stringify(checklistState));
    return true;
  } catch {
    return false;
  }
}

export function resetAll() {
  completed.clear();
  for (const key of Object.keys(checklistState)) delete checklistState[key];
  for (const key of Object.keys(solvedExercises)) delete solvedExercises[key];
  persistProgress();
  try {
    localStorage.removeItem(CHECKLIST_KEY);
    localStorage.removeItem(EXERCISE_KEY);
  } catch {}
}
