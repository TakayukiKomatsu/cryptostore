// src/shared/components/Skeleton.tsx
// WHY: A skeleton is a placeholder that matches the rough shape of the content
// being loaded. It's better than a spinner because it signals WHERE content
// will appear, reducing layout shift anxiety.
import { cn } from '@/lib/utils'

interface Props {
  className?: string
}

// WHY: We build our own thin wrapper instead of using shadcn's directly
// so we can add the TableSkeleton convenience component in the same file.
export function Skeleton({ className }: Props) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-md bg-muted',
        className,
      )}
    />
  )
}

// WHY: TableSkeleton is a convenience export — every data table in the app
// shows the same skeleton pattern while loading. Co-locating it here means
// callers can import both from the same file.
export function TableSkeleton({ rows = 10 }: { rows?: number }) {
  return (
    <div className='space-y-3'>
      {Array.from({ length: rows }).map((_, i) => (
        // WHY: Index key is intentional for skeletons — they have no identity
        // biome-ignore lint/suspicious/noArrayIndexKey: skeleton rows have no stable identity
        <div key={i} className='flex items-center gap-4 px-4'>
          <Skeleton className='h-8 w-8 shrink-0 rounded-full' />
          <Skeleton className='h-4 flex-1' />
          <Skeleton className='h-4 w-24' />
          <Skeleton className='h-4 w-24' />
          <Skeleton className='h-4 w-24' />
          <Skeleton className='h-4 w-24' />
        </div>
      ))}
    </div>
  )
}
