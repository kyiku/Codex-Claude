import { useState, useEffect } from 'react';
import { Post } from '../types';
import { PostService } from '../services/post.service';
import { useAuth } from '../contexts/FirebaseAuthContext';

export const usePosts = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    setLoading(true);
    setError(null);

    // Subscribe to real-time updates
    const unsubscribe = PostService.subscribeToPosts((updatedPosts) => {
      setPosts(updatedPosts);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const createPost = async (postData: { title: string; content: string }) => {
    if (!user) throw new Error('User not authenticated');
    return PostService.createPost(postData, user);
  };

  const createReply = async (postId: number, replyContent: string) => {
    if (!user) throw new Error('User not authenticated');
    return PostService.createReply(postId.toString(), { content: replyContent }, user);
  };

  return {
    posts,
    loading,
    error,
    createPost,
    createReply
  };
};