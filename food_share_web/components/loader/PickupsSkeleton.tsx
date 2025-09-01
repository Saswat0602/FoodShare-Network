import { Skeleton, SkeletonText, SkeletonAvatar, SkeletonButton, SkeletonCard } from "./SkeletonLoader"

export function PickupsListSkeleton() {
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
                  </div>

                  {/* Recipient Info */}
                  <div className="flex items-center gap-2 mt-1">
                    <Skeleton className="w-16 h-4" />
                    <SkeletonAvatar size="w-6 h-6" />
                    <Skeleton className="w-20 h-4" />
                  </div>

                  {/* Location and Time */}
                  <div className="flex items-center gap-4 mt-2">
                    <Skeleton className="w-24 h-4" />
                    <Skeleton className="w-20 h-4" />
                    <Skeleton className="w-16 h-4" />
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
                  <SkeletonButton size="h-8 w-24" />
                </div>
              </div>
            </div>
          </div>
        </SkeletonCard>
      ))}
    </div>
  )
}

export function PickupsPageSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <SkeletonText lines={1} height="h-8" className="mb-2" />
          <SkeletonText lines={1} height="h-4" className="w-64" />
        </div>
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

      {/* Pickups List */}
      <PickupsListSkeleton />
    </div>
  )
}
