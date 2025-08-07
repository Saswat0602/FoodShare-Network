"use client"

import { useState, useEffect } from "react"
import { 
  MessageSquare, 
  Heart, 
  Share2, 
  MoreHorizontal,
  Send,
  Image as ImageIcon,
  Smile,
  Loader2,
  User
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Navigation } from "@/components/layout/navigation"
import { useSocial } from "@/hooks/useSocial"
import { useSelector } from "react-redux"
import { RootState } from "@/redux/store"

export default function SocialPage() {
  const { user } = useSelector((state: RootState) => state.auth)
  const { posts, loading, error, fetchPosts, createPost, likePost, commentOnPost } = useSocial()
  const [newPost, setNewPost] = useState("")
  const [commentText, setCommentText] = useState("")
  const [replyingTo, setReplyingTo] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      fetchPosts()
    }
  }, [user, fetchPosts])

  const handleCreatePost = async () => {
    if (!newPost.trim()) return
    
    await createPost({ content: newPost })
    setNewPost("")
  }

  const handleLike = async (postId: string) => {
    await likePost(postId)
  }

  const handleComment = async (postId: string) => {
    if (!commentText.trim()) return
    
    await commentOnPost(postId, commentText)
    setCommentText("")
    setReplyingTo(null)
  }

  const formatTime = (dateString?: string) => {
    if (!dateString) return "Unknown"
    const date = new Date(dateString)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
    
    if (diffInMinutes < 1) return "Just now"
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    const diffInHours = Math.floor(diffInMinutes / 60)
    if (diffInHours < 24) return `${diffInHours}h ago`
    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays}d ago`
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Community Feed</h1>
          <p className="text-text-secondary">Connect with your local food sharing community</p>
        </div>

        {/* Create Post */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex space-x-3">
              <div className="w-10 h-10 bg-divider rounded-full flex items-center justify-center flex-shrink-0">
                <User className="h-5 w-5 text-text-secondary" />
              </div>
              <div className="flex-1 space-y-3">
                <textarea
                  placeholder="Share something with your community..."
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  className="w-full h-20 resize-none border-0 bg-transparent text-text-primary placeholder:text-text-secondary focus:outline-none"
                />
                <div className="flex items-center justify-between">
                  <div className="flex space-x-2">
                    <Button variant="ghost" size="sm">
                      <ImageIcon className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Smile className="h-4 w-4" />
                    </Button>
                  </div>
                  <Button 
                    onClick={handleCreatePost}
                    disabled={!newPost.trim() || loading}
                    size="sm"
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Post"}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-error/10 border border-error/20 rounded-lg">
            <p className="text-sm text-error">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {/* Posts Feed */}
        {!loading && (
          <div className="space-y-6">
            {posts?.map((post) => (
              <Card key={post.id} className="card-hover">
                <CardContent className="p-6">
                  {/* Post Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-divider rounded-full flex items-center justify-center">
                        <User className="h-5 w-5 text-text-secondary" />
                      </div>
                      <div>
                        <p className="font-medium text-text-primary">
                          {post.author?.name || 'Anonymous'}
                        </p>
                        <p className="text-sm text-text-secondary">
                          {formatTime(post.createdAt)}
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Post Content */}
                  <div className="mb-4">
                    <p className="text-text-primary whitespace-pre-wrap">{post.content}</p>
                    {post.images && post.images.length > 0 && (
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        {post.images.map((image, index) => (
                          <img
                            key={index}
                            src={image}
                            alt="Post image"
                            className="w-full h-32 object-cover rounded-lg"
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Post Stats */}
                  <div className="flex items-center justify-between text-sm text-text-secondary mb-4">
                    <div className="flex items-center space-x-4">
                      <span>{post.likes?.length || 0} likes</span>
                      <span>{post.comments?.length || 0} comments</span>
                    </div>
                  </div>

                  {/* Post Actions */}
                  <div className="flex items-center space-x-4 border-t border-border pt-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleLike(post.id)}
                      className={`flex items-center space-x-2 ${
                        post.likes?.some(like => like.userId === user?.id) 
                          ? 'text-error' 
                          : 'text-text-secondary'
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${
                        post.likes?.some(like => like.userId === user?.id) 
                          ? 'fill-current' 
                          : ''
                      }`} />
                      <span>Like</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setReplyingTo(replyingTo === post.id ? null : post.id)}
                      className="flex items-center space-x-2 text-text-secondary"
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span>Comment</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex items-center space-x-2 text-text-secondary"
                    >
                      <Share2 className="h-4 w-4" />
                      <span>Share</span>
                    </Button>
                  </div>

                  {/* Comments Section */}
                  {post.comments && post.comments.length > 0 && (
                    <div className="mt-4 space-y-3">
                      {post.comments.map((comment) => (
                        <div key={comment.id} className="flex space-x-3">
                          <div className="w-8 h-8 bg-divider rounded-full flex items-center justify-center flex-shrink-0">
                            <User className="h-4 w-4 text-text-secondary" />
                          </div>
                          <div className="flex-1">
                            <div className="bg-surface rounded-lg p-3">
                              <p className="text-sm font-medium text-text-primary">
                                {comment.author?.name || 'Anonymous'}
                              </p>
                              <p className="text-sm text-text-primary mt-1">
                                {comment.content}
                              </p>
                            </div>
                            <div className="flex items-center space-x-4 mt-2 text-xs text-text-secondary">
                              <span>{formatTime(comment.createdAt)}</span>
                              <button className="hover:text-text-primary">Like</button>
                              <button className="hover:text-text-primary">Reply</button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Comment Input */}
                  {replyingTo === post.id && (
                    <div className="mt-4 flex space-x-3">
                      <div className="w-8 h-8 bg-divider rounded-full flex items-center justify-center flex-shrink-0">
                        <User className="h-4 w-4 text-text-secondary" />
                      </div>
                      <div className="flex-1 flex space-x-2">
                        <Input
                          placeholder="Write a comment..."
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          className="flex-1"
                        />
                        <Button
                          size="sm"
                          onClick={() => handleComment(post.id)}
                          disabled={!commentText.trim()}
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && (!posts || posts.length === 0) && (
          <Card className="text-center py-12">
            <CardContent>
              <MessageSquare className="h-12 w-12 text-text-secondary mx-auto mb-4" />
              <h3 className="text-lg font-medium text-text-primary mb-2">No posts yet</h3>
              <p className="text-text-secondary mb-4">
                Be the first to share something with your community!
              </p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
} 