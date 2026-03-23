// src/features/markets/components/Pagination.tsx
// WHY: Pagination stores the current page in the URL (via TanStack Router search params)
// instead of component state. This makes pages bookmarkable and shareable.
// The URL is the source of truth for pagination.
import { useNavigate } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Props {
  currentPage: number
}

export function Pagination({ currentPage }: Props) {
  const navigate = useNavigate({ from: '/' })

  function goToPage(page: number) {
    // WHY: navigate with search param merging — we update only `page`
    // without losing other search params (e.g., category filter from URL).
    navigate({
      search: (prev) => ({ ...prev, page }),
    })
    // WHY: Scroll to top when paginating so the user sees the new results
    // from the beginning of the list, not from wherever they scrolled to.
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className='flex items-center justify-center gap-2 py-4'>
      <Button
        variant='outline'
        size='sm'
        onClick={() => goToPage(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label='Previous page'
        className='gap-1'
      >
        <ChevronLeft className='h-4 w-4' />
        Previous
      </Button>

      <span className='min-w-16 rounded-md border border-border/50 bg-muted/30 px-3 py-1.5 text-center text-sm font-medium'>
        {currentPage}
      </span>

      <Button
        variant='outline'
        size='sm'
        onClick={() => goToPage(currentPage + 1)}
        aria-label='Next page'
        className='gap-1'
      >
        Next
        <ChevronRight className='h-4 w-4' />
      </Button>
    </div>
  )
}
