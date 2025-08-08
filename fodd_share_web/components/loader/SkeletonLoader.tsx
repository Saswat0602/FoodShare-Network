import { cn } from "@/lib/utils"

interface SkeletonProps {
  className?: string
  children?: React.ReactNode
}

export function Skeleton({ className, children }: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-gray-200 dark:bg-gray-700",
        className
      )}
    >
      {children}
    </div>
  )
}

export function SkeletonText({ 
  className, 
  lines = 1, 
  height = "h-4" 
}: { 
  className?: string
  lines?: number
  height?: string
}) {
  return (
    <div className={cn("space-y-2", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={cn(height, i === lines - 1 ? "w-3/4" : "w-full")}
        />
      ))}
    </div>
  )
}

export function SkeletonAvatar({ 
  size = "w-10 h-10", 
  className 
}: { 
  size?: string
  className?: string 
}) {
  return (
    <Skeleton className={cn("rounded-full", size, className)} />
  )
}

export function SkeletonButton({ 
  size = "h-10", 
  className 
}: { 
  size?: string
  className?: string 
}) {
  return (
    <Skeleton className={cn("rounded-md", size, className)} />
  )
}

export function SkeletonCard({ 
  className,
  children 
}: { 
  className?: string
  children?: React.ReactNode
}) {
  return (
    <div className={cn("rounded-lg border bg-white p-6 shadow-sm", className)}>
      {children}
    </div>
  )
}
