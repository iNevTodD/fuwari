export function getMonthKey(): string {
  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const month = (currentDate.getMonth() + 1).toString();
  return `${year}-${month.padStart(2, "0")}`;
}
