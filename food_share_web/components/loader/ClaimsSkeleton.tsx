import { Skeleton, SkeletonText, SkeletonAvatar, SkeletonButton, SkeletonCard } from "./SkeletonLoader"

export function ClaimsListSkeleton() {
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

                  {/* Location and Time */}
                  <div className="flex items-center gap-4 mt-2">
                    <Skeleton className="w-24 h-4" />
                    <Skeleton className="w-20 h-4" />
                  </div>
                </div>

                {/* Status and Actions */}
                <div className="flex flex-col items-end gap-2">
                  <Skeleton className="w-20 h-6 rounded-full" />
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

export function ClaimsPageSkeleton() {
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

      {/* Search and Filters */}
      <SkeletonCard className="mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <Skeleton className="flex-1 h-10" />
          <div className="flex gap-2 flex-wrap">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonButton key={i} size="h-8 w-20" />
            ))}
          </div>
          <Skeleton className="w-32 h-10" />
        </div>
      </SkeletonCard>

      {/* Claims List */}
      <ClaimsListSkeleton />
    </div>
  )
}

export function CreateClaimSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <SkeletonButton size="h-10 w-16" />
        <div>
          <SkeletonText lines={1} height="h-8" className="mb-2" />
          <SkeletonText lines={1} height="h-4" className="w-64" />
        </div>
      </div>

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center">
              <Skeleton className="w-8 h-8 rounded-full" />
              {i < 2 && <Skeleton className="w-16 h-1 mx-2" />}
            </div>
          ))}
        </div>
        <div className="flex justify-between mt-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="w-20 h-4" />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-2">
          <SkeletonCard>
            <SkeletonText lines={1} height="h-6" className="mb-6" />
            <div className="space-y-6">
              <div className="space-y-4">
                <SkeletonText lines={1} height="h-4" />
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <SkeletonCard key={i} className="p-4">
                      <div className="flex items-start gap-3">
                        <Skeleton className="w-16 h-16 rounded-lg" />
                        <div className="flex-1">
                          <SkeletonText lines={1} height="h-5" className="mb-1" />
                          <SkeletonText lines={2} height="h-4" className="mb-2" />
                          <div className="flex items-center gap-4">
                            {Array.from({ length: 3 }).map((_, j) => (
                              <Skeleton key={j} className="w-16 h-4" />
                            ))}
                          </div>
                        </div>
                      </div>
                    </SkeletonCard>
                  ))}
                </div>
              </div>
            </div>
          </SkeletonCard>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <SkeletonCard>
            <SkeletonText lines={1} height="h-6" className="mb-4" />
            <div className="space-y-4">
              <SkeletonText lines={1} height="h-5" />
              <SkeletonText lines={1} height="h-4" />
              <div className="space-y-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex justify-between">
                    <Skeleton className="w-16 h-4" />
                    <Skeleton className="w-20 h-4" />
                  </div>
                ))}
              </div>
            </div>
          </SkeletonCard>
        </div>
      </div>
    </div>
  )
}
