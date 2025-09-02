import {
  collection,
  doc,
  addDoc,
  getDocs,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Unsubscribe,
  limit
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Post, Reply, User } from '../types';

export class PostService {
  private static readonly COLLECTION = 'posts';

  /**
   * Create a new post
   */
  static async createPost(
    postData: { title: string; content: string },
    user: User
  ): Promise<Post> {
    try {
      const docRef = await addDoc(collection(db, this.COLLECTION), {
        authorId: user.id,
        authorName: user.name,
        title: postData.title,
        content: postData.content,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      return {
        id: parseInt(docRef.id) || Date.now(),
        authorId: user.id,
        authorName: user.name,
        title: postData.title,
        content: postData.content,
        createdAt: new Date().toISOString(),
        replies: []
      };
    } catch (error) {
      console.error('Error creating post:', error);
      throw new Error('投稿の作成に失敗しました');
    }
  }

  /**
   * Create a reply to a post
   */
  static async createReply(
    postId: string,
    replyData: { content: string },
    user: User
  ): Promise<Reply> {
    try {
      const replyRef = await addDoc(
        collection(db, this.COLLECTION, postId, 'replies'),
        {
          authorId: user.id,
          authorName: user.name,
          content: replyData.content,
          createdAt: serverTimestamp()
        }
      );

      return {
        id: parseInt(replyRef.id) || Date.now(),
        authorId: user.id,
        authorName: user.name,
        content: replyData.content,
        createdAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error creating reply:', error);
      throw new Error('返信の作成に失敗しました');
    }
  }

  /**
   * Get all posts with replies
   */
  static async getAllPosts(): Promise<Post[]> {
    try {
      const q = query(
        collection(db, this.COLLECTION),
        orderBy('createdAt', 'desc')
      );

      const snapshot = await getDocs(q);
      const posts: Post[] = [];

      for (const doc of snapshot.docs) {
        const data = doc.data();
        
        // Get replies for each post
        const repliesSnapshot = await getDocs(
          query(
            collection(db, this.COLLECTION, doc.id, 'replies'),
            orderBy('createdAt', 'asc')
          )
        );

        const replies: Reply[] = repliesSnapshot.docs.map(replyDoc => {
          const replyData = replyDoc.data();
          return {
            id: parseInt(replyDoc.id) || Date.now(),
            authorId: replyData.authorId,
            authorName: replyData.authorName,
            content: replyData.content,
            createdAt: replyData.createdAt?.toDate?.()?.toISOString() || new Date().toISOString()
          };
        });

        posts.push({
          id: parseInt(doc.id) || Date.now(),
          authorId: data.authorId,
          authorName: data.authorName,
          title: data.title,
          content: data.content,
          createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
          replies
        });
      }

      return posts;
    } catch (error) {
      console.error('Error fetching posts:', error);
      throw new Error('投稿の取得に失敗しました');
    }
  }

  /**
   * Get recent posts (for dashboard)
   */
  static async getRecentPosts(limitCount: number = 5): Promise<Post[]> {
    try {
      const q = query(
        collection(db, this.COLLECTION),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );

      const snapshot = await getDocs(q);
      
      return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: parseInt(doc.id) || Date.now(),
          authorId: data.authorId,
          authorName: data.authorName,
          title: data.title,
          content: data.content,
          createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
          replies: [] // Don't fetch replies for recent posts preview
        };
      });
    } catch (error) {
      console.error('Error fetching recent posts:', error);
      throw new Error('最新の投稿の取得に失敗しました');
    }
  }

  /**
   * Subscribe to posts changes (real-time updates)
   */
  static subscribeToPosts(callback: (posts: Post[]) => void): Unsubscribe {
    const q = query(
      collection(db, this.COLLECTION),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q, async (snapshot) => {
      const posts: Post[] = [];

      for (const doc of snapshot.docs) {
        const data = doc.data();
        
        // Get replies for each post
        const repliesSnapshot = await getDocs(
          query(
            collection(db, this.COLLECTION, doc.id, 'replies'),
            orderBy('createdAt', 'asc')
          )
        );

        const replies: Reply[] = repliesSnapshot.docs.map(replyDoc => {
          const replyData = replyDoc.data();
          return {
            id: parseInt(replyDoc.id) || Date.now(),
            authorId: replyData.authorId,
            authorName: replyData.authorName,
            content: replyData.content,
            createdAt: replyData.createdAt?.toDate?.()?.toISOString() || new Date().toISOString()
          };
        });

        posts.push({
          id: parseInt(doc.id) || Date.now(),
          authorId: data.authorId,
          authorName: data.authorName,
          title: data.title,
          content: data.content,
          createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
          replies
        });
      }

      callback(posts);
    }, (error) => {
      console.error('Error in posts subscription:', error);
    });
  }
}