import { Skeleton, SkeletonText, SkeletonAvatar, SkeletonButton, SkeletonCard } from "./SkeletonLoader"

export function RatingsListSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, index) => (
        <SkeletonCard key={index} className="hover:shadow-md transition-shadow">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* User Info */}
            <div className="flex items-start gap-3 flex-shrink-0">
              <SkeletonAvatar size="w-12 h-12" />
              <div className="min-w-0">
                <SkeletonText lines={1} height="h-5" className="mb-1" />
                <SkeletonText lines={1} height="h-4" className="w-20" />
              </div>
            </div>

            {/* Rating Content */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                <div className="flex-1 min-w-0">
                  {/* Donation Info */}
                  <div className="flex items-center gap-2 mb-2">
                    <Skeleton className="w-4 h-4" />
                    <SkeletonText lines={1} height="h-5" className="w-48" />
                  </div>

                  {/* Rating Stars */}
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Skeleton key={i} className="w-4 h-4" />
                      ))}
                    </div>
                    <Skeleton className="w-8 h-4" />
                    <Skeleton className="w-16 h-4 rounded-full" />
                  </div>

                  {/* Rating Aspects */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="text-xs">
                        <Skeleton className="w-16 h-3 mb-1" />
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, j) => (
                            <Skeleton key={j} className="w-3 h-3" />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Comment */}
                  <SkeletonText lines={3} height="h-4" className="mb-3" />

                  {/* Ratee Info */}
                  <div className="flex items-center gap-2">
                    <Skeleton className="w-16 h-4" />
                    <SkeletonText lines={1} height="h-4" className="w-24" />
                  </div>
                </div>

                {/* Date */}
                <div className="text-sm text-gray-500 flex-shrink-0">
                  <Skeleton className="w-20 h-4" />
                </div>
              </div>
            </div>
          </div>
        </SkeletonCard>
      ))}
    </div>
  )
}

export function RatingsPageSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <SkeletonText lines={1} height="h-8" className="mb-2" />
          <SkeletonText lines={1} height="h-4" className="w-64" />
        </div>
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

      {/* Search and Filters */}
      <SkeletonCard className="mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <Skeleton className="flex-1 h-10" />
          <div className="flex gap-2 flex-wrap">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonButton key={i} size="h-8 w-24" />
            ))}
          </div>
          <Skeleton className="w-32 h-10" />
        </div>
      </SkeletonCard>

      {/* Ratings List */}
      <RatingsListSkeleton />
    </div>
  )
}
