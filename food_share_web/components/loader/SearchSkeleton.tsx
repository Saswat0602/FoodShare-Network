import { Skeleton, SkeletonText, SkeletonAvatar, SkeletonButton, SkeletonCard } from "./SkeletonLoader"

export function SearchResultsSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, index) => (
        <SkeletonCard key={index} className="hover:shadow-md transition-shadow">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Image */}
            <div className="w-24 h-24 bg-gray-200 rounded-lg flex-shrink-0 flex items-center justify-center">
              <Skeleton className="w-8 h-8" />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <SkeletonText lines={1} height="h-6" className="mb-2" />
                  <SkeletonText lines={2} height="h-4" className="mb-2" />
                  
                  {/* Donor Info */}
                  <div className="flex items-center gap-2 mt-2">
                    <Skeleton className="w-12 h-4" />
                    <SkeletonAvatar size="w-6 h-6" />
                    <Skeleton className="w-20 h-4" />
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Skeleton key={i} className="w-3 h-3" />
                      ))}
                    </div>
                    <Skeleton className="w-8 h-4" />
                  </div>

                  {/* Details */}
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex items-center gap-1">
                      <Skeleton className="w-3 h-3" />
                      <Skeleton className="w-16 h-4" />
                    </div>
                    <div className="flex items-center gap-1">
                      <Skeleton className="w-3 h-3" />
                      <Skeleton className="w-24 h-4" />
                      <Skeleton className="w-16 h-4" />
                    </div>
                    <div className="flex items-center gap-1">
                      <Skeleton className="w-3 h-3" />
                      <Skeleton className="w-20 h-4" />
                    </div>
                  </div>

                  {/* Expiry */}
                  <div className="mt-2">
                    <Skeleton className="w-32 h-4" />
                  </div>
                </div>

                {/* Status and Actions */}
                <div className="flex flex-col items-end gap-2">
                  <Skeleton className="w-20 h-6 rounded-full" />
                  <div className="flex gap-2">
                    <SkeletonButton size="h-8 w-24" />
                    <SkeletonButton size="h-8 w-16" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </SkeletonCard>
      ))}
    </div>
  )
}

export function SearchPageSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <SkeletonText lines={1} height="h-8" className="mb-2" />
          <SkeletonText lines={1} height="h-4" className="w-64" />
        </div>
      </div>

      {/* Search Bar */}
      <SkeletonCard className="mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <Skeleton className="flex-1 h-10" />
          <SkeletonButton size="h-10 w-24" />
          <Skeleton className="w-32 h-10" />
        </div>

        {/* Filters Panel */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Category Filter */}
            <div className="flex-1">
              <SkeletonText lines={1} height="h-4" className="mb-3" />
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {Array.from({ length: 9 }).map((_, i) => (
                  <SkeletonButton key={i} size="h-8 w-full" />
                ))}
              </div>
            </div>

            {/* Distance Filter */}
            <div className="lg:w-48">
              <SkeletonText lines={1} height="h-4" className="mb-3" />
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <SkeletonButton key={i} size="h-8 w-full" />
                ))}
              </div>
            </div>

            {/* Clear Filters */}
            <div className="flex items-end">
              <SkeletonButton size="h-10 w-24" />
            </div>
          </div>
        </div>
      </SkeletonCard>

      {/* Results Count */}
      <div className="mb-6">
        <Skeleton className="w-48 h-4" />
      </div>

      {/* Search Results */}
      <SearchResultsSkeleton />
    </div>
  )
}
