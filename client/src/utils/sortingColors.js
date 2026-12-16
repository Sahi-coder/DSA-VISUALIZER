export const SORTING_LEGEND_ITEMS = [
  { label: 'Unsorted', colorClass: 'bg-slate-400 dark:bg-slate-600' },
  { label: 'Comparing', colorClass: 'bg-amber-500 dark:bg-amber-400' },
  { label: 'Swapping / Write', colorClass: 'bg-rose-600 dark:bg-rose-500' },
  { label: 'Pivot', colorClass: 'bg-indigo-600 dark:bg-indigo-500' },
  { label: 'Sorted', colorClass: 'bg-teal-600 dark:bg-teal-500' },
]

export function getSortingBarColor(index, step) {
  if (step.swapping.includes(index)) {
    return 'bg-rose-600 dark:bg-rose-500'
  }
  if (step.comparing.includes(index)) {
    return 'bg-amber-500 dark:bg-amber-400'
  }
  if (step.pivot === index) {
    return 'bg-indigo-600 dark:bg-indigo-500'
  }
  if (step.sorted.includes(index)) {
    return 'bg-teal-600 dark:bg-teal-500'
  }
  return 'bg-slate-400 dark:bg-slate-600'
}
