// src/features/markets/components/CategoryFilter.tsx
// WHY: CategoryFilter uses useTransition to mark the category change as a
// non-urgent update. When the user picks a new category, the table re-renders
// with new data — a potentially slow operation. useTransition keeps the
// dropdown interactive while the new data renders in the background.
import { useTransition } from 'react'
import { useFiltersStore } from '@/shared/stores/filtersStore'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Category } from '../types'

interface Props {
  categories: Category[]
}

export function CategoryFilter({ categories }: Props) {
  const category = useFiltersStore((s) => s.category)
  const setCategory = useFiltersStore((s) => s.setCategory)

  // WHY: startTransition tells React this update is non-urgent — keeping the
  // dropdown responsive has higher priority than re-rendering the table below.
  const [isPending, startTransition] = useTransition()

  function handleChange(value: string) {
    startTransition(() => {
      setCategory(value === 'all' ? null : value)
    })
  }

  return (
    <Select value={category ?? 'all'} onValueChange={handleChange}>
      <SelectTrigger
        className='w-48'
        aria-busy={isPending}
        data-pending={isPending}
      >
        <SelectValue placeholder='All categories' />
      </SelectTrigger>
      <SelectContent className='max-h-64'>
        <SelectItem value='all'>All categories</SelectItem>
        {categories.map((cat) => (
          <SelectItem key={cat.category_id} value={cat.category_id}>
            {cat.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
