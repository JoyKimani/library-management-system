const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  const dueTime = dueDate.getTime();
  const returnTime = returnDate.getTime();

  if (!Number.isFinite(dueTime) || !Number.isFinite(returnTime)) {
    throw new RangeError("Due date and return date must be valid dates.");
  }
  if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
    throw new RangeError("The daily fine rate must be a non-negative number.");
  }

  const lateDays = Math.max(0, Math.ceil((returnTime - dueTime) / MILLISECONDS_PER_DAY));
  return Math.round(lateDays * ratePerDay * 100) / 100;
}
