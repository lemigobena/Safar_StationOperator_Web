export function getCurrentShiftLabel(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 6 && hour < 18) {
    return 'DAY SHIFT 06:00–18:00 EAT';
  }
  return 'NIGHT SHIFT 18:00–06:00 EAT';
}

export function getShortShiftLabel(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 6 && hour < 18) {
    return 'SHIFT 06:00–18:00';
  }
  return 'SHIFT 18:00–06:00';
}
