'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  Users, 
  Heart, 
  MessageCircle, 
  Share2, 
  Plus,
  MoreHorizontal,
  Image,
  Calendar,
  MapPin,
  Award
} from 'lucide-react';
import { RootState, AppDispatch } from '../../redux/store';
import { 
  fetchSocialFeed,
  likePost,
  unlikePost,
  commentOnPost,
  createSocialPost
} from '../../redux/slices/socialSlice';
import Card from '../../components/common/Card';
import ActionButton from '../../components/common/ActionButton';
import LoadingState from '../../components/common/LoadingState';
import Modal from '../../components/common/Modal';
import FormInput from '../../components/common/FormInput';
import { cn } from '../../lib/utils';

interface SocialPost {
  id: string;
  author: {
    id: string;
    name: string;
    avatar?: string;
    isVerified?: boolean;
  };
  content: string;
  type: 'donation' | 'achievement' | 'text' | 'image';
  images?: string[];
  metadata?: {
    donationId?: string;
    achievementId?: string;
    location?: string;
  };
  engagement: {
    likes: number;
    comments: number;
    shares: number;
  };
  isLiked: boolean;
  createdAt: string;
}

export default function SocialPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { feed, isLoading, error } = useSelector((state: RootState) => state.social);
  const { user } = useSelector((state: RootState) => state.auth);

  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [activeTab, setActiveTab] = useState<'feed' | 'trending' | 'following'>('feed');

  useEffect(() => {
    dispatch(fetchSocialFeed({}));
  }, [dispatch]);

  const handleLikePost = (postId: string, isCurrentlyLiked: boolean) => {
    if (isCurrentlyLiked) {
      dispatch(unlikePost(postId));
    } else {
      dispatch(likePost(postId));
    }
  };

  const handleCreatePost = async () => {
    if (!newPostContent.trim()) return;
    
    try {
      await dispatch(createSocialPost({
        content: newPostContent,
        type: 'text'
      }));
      setNewPostContent('');
      setIsCreatePostOpen(false);
    } catch (error) {
      console.error('Failed to create post:', error);
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const PostCard = ({ post }: { post: SocialPost }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
    >
      <Card className="hover:shadow-md transition-shadow">
        <div className="space-y-4">
          {/* Post Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-sm font-semibold text-primary">
                  {post.author.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{post.author.name}</span>
                  {post.author.isVerified && (
                    <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{formatTimeAgo(post.createdAt)}</span>
                  {post.type === 'donation' && (
                    <>
                      <span>•</span>
                      <MapPin className="h-3 w-3" />
                      <span>Shared food</span>
                    </>
                  )}
                  {post.type === 'achievement' && (
                    <>
                      <span>•</span>
                      <Award className="h-3 w-3" />
                      <span>Achievement unlocked</span>
                    </>
                  )}
                </div>
              </div>
            </div>
            
            <ActionButton variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </ActionButton>
          </div>

          {/* Post Content */}
          <div className="space-y-3">
            <p className="text-foreground">{post.content}</p>
            
            {post.images && post.images.length > 0 && (
              <div className={cn(
                "grid gap-2 rounded-lg overflow-hidden",
                post.images.length === 1 ? "grid-cols-1" : "grid-cols-2"
              )}>
                {post.images.map((image, index) => (
                  <div key={index} className="aspect-video bg-muted flex items-center justify-center">
                    <Image className="h-8 w-8 text-muted-foreground" />
                  </div>
                ))}
              </div>
            )}

            {post.type === 'donation' && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 text-green-700">
                  <MapPin className="h-4 w-4" />
                  <span className="font-medium">Food donation available</span>
                </div>
                <p className="text-sm text-green-600 mt-1">
                  Fresh vegetables available for pickup in downtown area
                </p>
              </div>
            )}

            {post.type === 'achievement' && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center gap-2 text-yellow-700">
                  <Award className="h-4 w-4" />
                  <span className="font-medium">Community Hero Badge Earned!</span>
                </div>
                <p className="text-sm text-yellow-600 mt-1">
                  Completed 50 successful food donations
                </p>
              </div>
            )}
          </div>

          {/* Post Actions */}
          <div className="flex items-center justify-between pt-2 border-t">
            <div className="flex items-center gap-6">
              <ActionButton
                variant="ghost"
                size="sm"
                onClick={() => handleLikePost(post.id, post.isLiked)}
                className={cn(
                  "gap-2 hover:text-red-500",
                  post.isLiked && "text-red-500"
                )}
              >
                <Heart className={cn("h-4 w-4", post.isLiked && "fill-current")} />
                <span>{post.engagement.likes}</span>
              </ActionButton>
              
              <ActionButton variant="ghost" size="sm" className="gap-2 hover:text-blue-500">
                <MessageCircle className="h-4 w-4" />
                <span>{post.engagement.comments}</span>
              </ActionButton>
              
              <ActionButton variant="ghost" size="sm" className="gap-2 hover:text-green-500">
                <Share2 className="h-4 w-4" />
                <span>{post.engagement.shares}</span>
              </ActionButton>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="container mx-auto px-4 py-8 max-w-2xl space-y-6"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Community Feed</h1>
              <p className="text-muted-foreground">
                See what's happening in your food sharing community
              </p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex rounded-lg border">
          {[
            { id: 'feed' as const, label: 'Feed' },
            { id: 'trending' as const, label: 'Trending' },
            { id: 'following' as const, label: 'Following' }
          ].map((tab) => (
            <ActionButton
              key={tab.id}
              variant={activeTab === tab.id ? 'default' : 'ghost'}
              onClick={() => setActiveTab(tab.id)}
              className="rounded-none first:rounded-l-lg last:rounded-r-lg flex-1"
            >
              {tab.label}
            </ActionButton>
          ))}
        </div>
      </motion.div>

      {/* Create Post */}
      <motion.div variants={itemVariants}>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <span className="text-sm font-semibold text-primary">
                {user?.fullName?.charAt(0).toUpperCase() || 'U'}
              </span>
            </div>
            <ActionButton
              variant="outline"
              onClick={() => setIsCreatePostOpen(true)}
              className="flex-1 justify-start text-muted-foreground"
            >
              What's happening in your community?
            </ActionButton>
            <ActionButton>
              <Plus className="h-4 w-4" />
            </ActionButton>
          </div>
        </Card>
      </motion.div>

      {/* Feed Content */}
      <motion.div variants={itemVariants}>
        {isLoading ? (
          <div className="text-center py-12">
            <LoadingState text="Loading social feed..." />
          </div>
        ) : error ? (
          <Card className="text-center py-12">
            <div className="space-y-4">
              <Users className="h-12 w-12 mx-auto text-red-500" />
              <div>
                <h3 className="font-semibold text-red-600">Failed to Load Feed</h3>
                <p className="text-sm text-muted-foreground">{error}</p>
              </div>
              <ActionButton
                onClick={() => dispatch(fetchSocialFeed({}))}
                variant="outline"
              >
                Try Again
              </ActionButton>
            </div>
          </Card>
        ) : feed?.length === 0 ? (
          <Card className="text-center py-12">
            <div className="space-y-4">
              <Users className="h-12 w-12 mx-auto text-muted-foreground" />
              <div>
                <h3 className="font-semibold">No Posts Yet</h3>
                <p className="text-sm text-muted-foreground">
                  Be the first to share something with your community!
                </p>
              </div>
              <ActionButton onClick={() => setIsCreatePostOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Post
              </ActionButton>
            </div>
          </Card>
        ) : (
          <div className="space-y-6">
            {feed?.map((post: any, index: number) => (
              <motion.div
                key={post.id}
                variants={itemVariants}
                transition={{ delay: index * 0.1 }}
              >
                <PostCard post={post} />
              </motion.div>
            )) || (
              // Mock posts for demonstration
              [...Array(3)].map((_, index) => (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  transition={{ delay: index * 0.1 }}
                >
                  <PostCard post={{
                    id: `mock-${index}`,
                    author: {
                      id: `user-${index}`,
                      name: ['Sarah Johnson', 'Mike Chen', 'Emily Davis'][index],
                      isVerified: index === 0
                    },
                    content: [
                      'Just shared fresh vegetables from my garden! Available for pickup until 6 PM today 🥕🥬',
                      'Earned my Community Hero badge! Thanks to everyone who made this possible 🏆',
                      'Looking for families who could use some extra groceries this week. Please reach out! 💚'
                    ][index],
                    type: ['donation', 'achievement', 'text'][index] as any,
                    engagement: {
                      likes: [23, 45, 12][index],
                      comments: [5, 8, 3][index],
                      shares: [2, 12, 1][index]
                    },
                    isLiked: index === 1,
                    createdAt: new Date(Date.now() - index * 60 * 60 * 1000).toISOString()
                  }} />
                </motion.div>
              ))
            )}
          </div>
        )}
      </motion.div>

      {/* Create Post Modal */}
      <Modal
        isOpen={isCreatePostOpen}
        onClose={() => setIsCreatePostOpen(false)}
        title="Create Post"
        description="Share something with your community"
      >
        <div className="space-y-4">
          <FormInput
            placeholder="What's happening in your community?"
            value={newPostContent}
            onChange={setNewPostContent}
            type="textarea"
            rows={4}
          />
          
          <div className="flex items-center gap-2">
            <ActionButton variant="outline" size="sm">
              <Image className="h-4 w-4 mr-2" />
              Add Photo
            </ActionButton>
            <ActionButton variant="outline" size="sm">
              <MapPin className="h-4 w-4 mr-2" />
              Add Location
            </ActionButton>
          </div>
          
          <div className="flex justify-end gap-2 pt-4">
            <ActionButton 
              variant="outline" 
              onClick={() => setIsCreatePostOpen(false)}
            >
              Cancel
            </ActionButton>
            <ActionButton 
              onClick={handleCreatePost}
              disabled={!newPostContent.trim()}
            >
              Post
            </ActionButton>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}