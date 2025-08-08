import { Skeleton, SkeletonText, SkeletonAvatar, SkeletonButton, SkeletonCard } from "./SkeletonLoader"

export function DashboardStatsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {Array.from({ length: 4 }).map((_, i) => (
        <SkeletonCard key={i} className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <SkeletonText lines={1} height="h-4" className="mb-2" />
              <SkeletonText lines={1} height="h-8" />
            </div>
            <Skeleton className="w-12 h-12 rounded-lg" />
          </div>
          <div className="mt-4 flex items-center gap-2">
            <Skeleton className="w-4 h-4" />
            <Skeleton className="w-16 h-4" />
          </div>
        </SkeletonCard>
      ))}
    </div>
  )
}

export function RecentActivitySkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <SkeletonCard key={index} className="hover:shadow-md transition-shadow">
          <div className="flex items-start gap-4">
            {/* Activity Icon */}
            <div className="flex-shrink-0">
              <Skeleton className="w-10 h-10 rounded-lg" />
            </div>

            {/* Activity Content */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <SkeletonText lines={1} height="h-5" className="mb-1" />
                  <SkeletonText lines={2} height="h-4" className="mb-2" />
                  
                  {/* Activity Details */}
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

                  {/* Related Items */}
                  <div className="flex items-center gap-2 mt-2">
                    <Skeleton className="w-16 h-4" />
                    <SkeletonAvatar size="w-6 h-6" />
                    <Skeleton className="w-20 h-4" />
                  </div>
                </div>

                {/* Time and Status */}
                <div className="flex flex-col items-end gap-2">
                  <Skeleton className="w-16 h-4" />
                  <Skeleton className="w-20 h-5 rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </SkeletonCard>
      ))}
    </div>
  )
}

export function DashboardPageSkeleton() {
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

      {/* Stats Cards */}
      <DashboardStatsSkeleton />

      {/* Quick Actions */}
      <SkeletonCard className="mb-8">
        <SkeletonText lines={1} height="h-6" className="mb-4" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="text-center">
              <Skeleton className="w-12 h-12 rounded-lg mx-auto mb-2" />
              <SkeletonText lines={1} height="h-4" />
            </div>
          ))}
        </div>
      </SkeletonCard>

      {/* Recent Activity */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <SkeletonText lines={1} height="h-6" />
          <SkeletonButton size="h-8 w-24" />
        </div>
        <RecentActivitySkeleton />
      </div>
    </div>
  )
}

export function RecentActivityPageSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <SkeletonText lines={1} height="h-8" className="mb-2" />
          <SkeletonText lines={1} height="h-4" className="w-64" />
        </div>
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

      {/* Activity List */}
      <RecentActivitySkeleton />
    </div>
  )
}
