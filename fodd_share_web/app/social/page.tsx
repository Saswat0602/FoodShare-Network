"use client"

import { useState, useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  MoreHorizontal,
  User,
  Package,
  Award,
  Loader2,
  Plus,
  Send
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { RootState } from "@/redux/store"
import { AppDispatch } from "@/redux/store"
import { fetchSocialPosts, createPost, likePost, commentOnPost } from "@/redux/slices/socialSlice"
import { useToast } from "@/hooks/useToast"
import { SocialPageSkeleton } from "@/components/loader"

export default function SocialPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { posts, isLoading, error } = useSelector((state: RootState) => state.social);
  const { showToast } = useToast();
  
  const [newPostContent, setNewPostContent] = useState('');
  const [isCreatingPost, setIsCreatingPost] = useState(false);

  // Fetch social posts on component mount
  useEffect(() => {
    dispatch(fetchSocialPosts({}));
  }, [dispatch]);

  // Handle errors
  useEffect(() => {
    if (error) {
      showToast({ message: error, type: 'destructive' });
    }
  }, [error, showToast]);

  const handleCreatePost = async () => {
    if (!newPostContent.trim()) {
      showToast({ message: 'Please enter some content for your post', type: 'destructive' });
      return;
    }

    setIsCreatingPost(true);
    dispatch(createPost({ content: newPostContent }));
    setNewPostContent('');
    showToast({ message: 'Post created successfully!', type: 'success' });
    setIsCreatingPost(false);
  };

  const handleLikePost = async (post: { id: string; isLiked: boolean; likesCount?: number; engagement?: { likes?: number } }) => {
    try {
      const currentLikes = typeof post.likesCount === 'number' ? post.likesCount : (post.engagement?.likes || 0);
      dispatch(
        likePost({
          postId: post.id,
          isLiked: !post.isLiked,
          likesCount: currentLikes + (post.isLiked ? -1 : 1),
        })
      );
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to like post';
      showToast({ message, type: 'destructive' });
    }
  };

  const handleComment = async (postId: string, comment: string) => {
    if (!comment.trim()) return;
    
    try {
      const newComment = {
        id: Date.now().toString(),
        author: { name: 'You' },
        content: comment,
        createdAt: new Date().toISOString(),
      };
      dispatch(commentOnPost({ postId, comment: newComment }));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to add comment';
      showToast({ message, type: 'destructive' });
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric'
    });
  };

  const getPostIcon = (type?: string) => {
    switch (type) {
      case 'donation':
        return <Package className="w-4 h-4 text-green-500" />;
      case 'achievement':
        return <Award className="w-4 h-4 text-yellow-500" />;
      default:
        return <User className="w-4 h-4 text-blue-500" />;
    }
  };

  const PostCard = ({ post }: { post: { id: string; author: { name: string; avatar?: string; isVerified?: boolean }; content: string; images?: string[]; likes: number; isLiked: boolean; comments?: Array<{ id: string; author: { name: string }; content: string; createdAt: string }>; createdAt: string; type?: string; engagement?: { likes?: number; comments?: number; shares?: number }; likesCount?: number } }) => {
    const [showComments, setShowComments] = useState(false);
    const [newComment, setNewComment] = useState('');

    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          {/* Post Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-gray-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900">
                    {post.author?.name || 'Anonymous'}
                  </span>
                  {post.author?.isVerified && (
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                      Verified
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  {getPostIcon(post.type)}
                  <span className="capitalize">{post.type}</span>
                  <span>•</span>
                  <span>{formatTime(post.createdAt)}</span>
                </div>
              </div>
            </div>
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </div>

          {/* Post Content */}
          <div className="mb-4">
            <p className="text-gray-900 leading-relaxed">{post.content}</p>
          </div>

          {/* Engagement Stats */}
          <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
            <div className="flex items-center gap-4">
              <span>{post.engagement?.likes || 0} likes</span>
              <span>{post.engagement?.comments || 0} comments</span>
              <span>{post.engagement?.shares || 0} shares</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleLikePost(post)}
              className={`flex items-center gap-2 ${
                post.isLiked ? 'text-red-500' : 'text-gray-500'
              }`}
            >
              <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-current' : ''}`} />
              Like
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowComments(!showComments)}
              className="flex items-center gap-2 text-gray-500"
            >
              <MessageCircle className="w-4 h-4" />
              Comment
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="flex items-center gap-2 text-gray-500"
            >
              <Share2 className="w-4 h-4" />
              Share
            </Button>
          </div>

          {/* Comments Section */}
          {showComments && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              {/* Add Comment */}
              <div className="flex gap-2 mb-4">
                <Input
                  placeholder="Write a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleComment(post.id, newComment);
                      setNewComment('');
                    }
                  }}
                />
                <Button
                  size="sm"
                  onClick={() => {
                    handleComment(post.id, newComment);
                    setNewComment('');
                  }}
                  disabled={!newComment.trim()}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>

              {/* Comments List */}
              <div className="space-y-3">
                {post.comments?.map((comment: { id: string; author: { name: string }; content: string; createdAt: string }) => (
                  <div key={comment.id} className="flex gap-3">
                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-gray-400" />
                    </div>
                    <div className="flex-1">
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm text-gray-900">
                            {comment.author?.name || 'Anonymous'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {formatTime(comment.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700">{comment.content}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  if (isLoading && posts.length === 0) {
    return <SocialPageSkeleton />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Social Feed</h1>
          <p className="text-gray-600 mt-2">Connect with the food sharing community</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto space-y-6">
        {/* Create Post */}
        <Card>
          <CardContent className="p-6">
            <div className="flex gap-3">
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <Input
                  placeholder="What's happening in your food sharing journey?"
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleCreatePost();
                    }
                  }}
                  className="mb-3"
                />
                <div className="flex justify-between items-center">
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Package className="w-4 h-4 mr-2" />
                      Donation
                    </Button>
                    <Button variant="outline" size="sm">
                      <Award className="w-4 h-4 mr-2" />
                      Achievement
                    </Button>
                  </div>
                  <Button
                    onClick={handleCreatePost}
                    disabled={!newPostContent.trim() || isCreatingPost}
                  >
                    {isCreatingPost ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Posting...
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        Post
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Posts Feed */}
        <div className="space-y-6">
          {posts.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <User className="w-12 h-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No posts yet</h3>
                <p className="text-gray-600 text-center mb-4">
                  Be the first to share your food sharing experience with the community!
                </p>
                <Button onClick={() => setNewPostContent('Hello community! 👋')}>
                  Create First Post
                </Button>
              </CardContent>
            </Card>
          ) : (
            posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))
          )}
        </div>

        {/* Loading indicator for subsequent loads */}
        {isLoading && posts.length > 0 && (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        )}
      </div>
    </div>
  )
}