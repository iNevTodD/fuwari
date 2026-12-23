export function getMonthKey(): string {
  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const month = (currentDate.getMonth() + 1).toString();
  return `${year}-${month.padStart(2, "0")}`;
}

export function getDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString();
  const day = date.getDate().toString();
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

export function parseDateKey(dateKey: string) : Date{
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}