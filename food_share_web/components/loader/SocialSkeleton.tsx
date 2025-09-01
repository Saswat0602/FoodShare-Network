import { Skeleton, SkeletonText, SkeletonAvatar, SkeletonButton, SkeletonCard } from "./SkeletonLoader"

export function SocialPostSkeleton() {
  return (
    <SkeletonCard className="hover:shadow-md transition-shadow">
      {/* Post Header */}
      <div className="flex items-start gap-3 mb-4">
        <SkeletonAvatar size="w-12 h-12" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <div>
              <SkeletonText lines={1} height="h-5" className="mb-1" />
              <SkeletonText lines={1} height="h-4" className="w-24" />
            </div>
            <Skeleton className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Post Content */}
      <div className="mb-4">
        <SkeletonText lines={3} height="h-4" className="mb-3" />
        
        {/* Post Image */}
        <div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center mb-3">
          <Skeleton className="w-12 h-12" />
        </div>

        {/* Post Type Badge */}
        <div className="flex items-center gap-2 mb-3">
          <Skeleton className="w-4 h-4" />
          <Skeleton className="w-20 h-5 rounded-full" />
        </div>
      </div>

      {/* Post Stats */}
      <div className="flex items-center justify-between py-3 border-t border-gray-200">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Skeleton className="w-4 h-4" />
            <Skeleton className="w-8 h-4" />
          </div>
          <div className="flex items-center gap-1">
            <Skeleton className="w-4 h-4" />
            <Skeleton className="w-8 h-4" />
          </div>
          <div className="flex items-center gap-1">
            <Skeleton className="w-4 h-4" />
            <Skeleton className="w-8 h-4" />
          </div>
        </div>
        <Skeleton className="w-16 h-4" />
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-4 pt-3 border-t border-gray-200">
        <div className="flex items-center gap-2 flex-1">
          <Skeleton className="w-4 h-4" />
          <Skeleton className="w-16 h-4" />
        </div>
        <div className="flex items-center gap-2 flex-1">
          <Skeleton className="w-4 h-4" />
          <Skeleton className="w-16 h-4" />
        </div>
        <div className="flex items-center gap-2 flex-1">
          <Skeleton className="w-4 h-4" />
          <Skeleton className="w-16 h-4" />
        </div>
      </div>

      {/* Comments */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <SkeletonText lines={1} height="h-4" className="mb-3" />
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="flex gap-3">
              <SkeletonAvatar size="w-8 h-8" />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Skeleton className="w-16 h-4" />
                  <Skeleton className="w-12 h-3" />
                </div>
                <SkeletonText lines={1} height="h-4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </SkeletonCard>
  )
}

export function SocialPageSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <SkeletonText lines={1} height="h-8" className="mb-2" />
          <SkeletonText lines={1} height="h-4" className="w-64" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Feed */}
        <div className="lg:col-span-3">
          {/* Create Post */}
          <SkeletonCard className="mb-6">
            <div className="flex gap-3">
              <SkeletonAvatar size="w-12 h-12" />
              <div className="flex-1">
                <Skeleton className="w-full h-20 rounded-lg mb-3" />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Skeleton className="w-4 h-4" />
                      <Skeleton className="w-16 h-4" />
                    </div>
                    <div className="flex items-center gap-2">
                      <Skeleton className="w-4 h-4" />
                      <Skeleton className="w-16 h-4" />
                    </div>
                  </div>
                  <SkeletonButton size="h-8 w-20" />
                </div>
              </div>
            </div>
          </SkeletonCard>

          {/* Posts Feed */}
          <div className="space-y-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <SocialPostSkeleton key={i} />
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          {/* Community Stats */}
          <SkeletonCard className="mb-6">
            <SkeletonText lines={1} height="h-6" className="mb-4" />
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between">
                  <Skeleton className="w-20 h-4" />
                  <Skeleton className="w-12 h-4" />
                </div>
              ))}
            </div>
          </SkeletonCard>

          {/* Trending Topics */}
          <SkeletonCard>
            <SkeletonText lines={1} height="h-6" className="mb-4" />
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Skeleton className="w-4 h-4" />
                  <Skeleton className="flex-1 h-4" />
                </div>
              ))}
            </div>
          </SkeletonCard>
        </div>
      </div>
    </div>
  )
}
