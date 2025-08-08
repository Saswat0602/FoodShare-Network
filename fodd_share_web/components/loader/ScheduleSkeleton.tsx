import { Skeleton, SkeletonText, SkeletonAvatar, SkeletonButton, SkeletonCard } from "./SkeletonLoader"

export function ScheduleEventSkeleton() {
  return (
    <SkeletonCard className="hover:shadow-md transition-shadow">
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Event Icon */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <Skeleton className="w-12 h-12 rounded-lg" />
          <div className="hidden lg:block">
            <Skeleton className="w-16 h-4 mb-1" />
            <Skeleton className="w-12 h-3" />
          </div>
        </div>

        {/* Event Content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
            <div className="flex-1 min-w-0">
              <SkeletonText lines={1} height="h-6" className="mb-2" />
              <SkeletonText lines={2} height="h-4" className="mb-2" />
              
              {/* Event Details */}
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center gap-1">
                  <Skeleton className="w-3 h-3" />
                  <Skeleton className="w-20 h-4" />
                </div>
                <div className="flex items-center gap-1">
                  <Skeleton className="w-3 h-3" />
                  <Skeleton className="w-24 h-4" />
                </div>
                <div className="flex items-center gap-1">
                  <Skeleton className="w-3 h-3" />
                  <Skeleton className="w-16 h-4" />
                </div>
              </div>

              {/* Participants */}
              <div className="flex items-center gap-2 mt-2">
                <Skeleton className="w-16 h-4" />
                <div className="flex -space-x-2">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <SkeletonAvatar key={i} size="w-8 h-8" />
                  ))}
                </div>
                <Skeleton className="w-8 h-4" />
              </div>

              {/* Notes */}
              <div className="mt-2 p-2 bg-gray-50 rounded">
                <Skeleton className="w-16 h-4 mb-1" />
                <SkeletonText lines={1} height="h-4" />
              </div>
            </div>

            {/* Status and Actions */}
            <div className="flex flex-col items-end gap-2">
              <Skeleton className="w-24 h-6 rounded-full" />
              <div className="flex gap-2">
                <SkeletonButton size="h-8 w-20" />
                <SkeletonButton size="h-8 w-16" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </SkeletonCard>
  )
}

export function SchedulePageSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <SkeletonText lines={1} height="h-8" className="mb-2" />
          <SkeletonText lines={1} height="h-4" className="w-64" />
        </div>
        <SkeletonButton size="h-10 w-32" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonCard key={i} className="p-6 text-center">
            <SkeletonText lines={1} height="h-8" className="mb-2" />
            <SkeletonText lines={1} height="h-4" className="w-24 mx-auto" />
          </SkeletonCard>
        ))}
      </div>

      {/* Filters */}
      <SkeletonCard className="mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex gap-2 flex-wrap">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonButton key={i} size="h-8 w-24" />
            ))}
          </div>
          <Skeleton className="w-32 h-10" />
        </div>
      </SkeletonCard>

      {/* Schedule Sections */}
      <div className="space-y-8">
        {/* Upcoming Events */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Skeleton className="w-4 h-4" />
            <SkeletonText lines={1} height="h-6" />
          </div>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <ScheduleEventSkeleton key={i} />
            ))}
          </div>
        </div>

        {/* Past Events */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Skeleton className="w-4 h-4" />
            <SkeletonText lines={1} height="h-6" />
          </div>
          <div className="space-y-4">
            {Array.from({ length: 2 }).map((_, i) => (
              <ScheduleEventSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
