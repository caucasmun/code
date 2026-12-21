export function getLocalDayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatStudyTime(totalSeconds = 0) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  if (hours) return `${hours} ч ${minutes} мин`;
  return `${minutes} мин`;
}

/** Дни засчитываются в серию после хотя бы одной минуты активного обучения. */
export function calculateStudyStreak(dailySeconds = {}, now = new Date()) {
  const today = getLocalDayKey(now);
  const todayIsActive = (dailySeconds[today] || 0) >= 60;
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!todayIsActive) cursor.setDate(cursor.getDate() - 1);

  let streak = 0;
  while ((dailySeconds[getLocalDayKey(cursor)] || 0) >= 60) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
