import React, { useState, useEffect, useContext } from 'react';
import { Post } from '../types';
import { api } from '../services/api';
import { AuthContext } from '../contexts/AuthContext';
import { PlusIcon, ChevronDownIcon, ChevronUpIcon } from './Icons';

const PostItem: React.FC<{ post: Post }> = ({ post }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const postDate = new Date(post.createdAt).toLocaleDateString('ja-JP');

    return (
        <div className="bg-white p-4 rounded-lg shadow transition-shadow hover:shadow-md">
            <div className="flex justify-between items-start cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
                <div>
                    <h3 className="text-lg font-bold text-primary">{post.title}</h3>
                    <p className="text-sm text-slate-500">
                        {post.authorName} が {postDate} に投稿
                    </p>
                </div>
                {isExpanded ? <ChevronUpIcon className="w-6 h-6 text-slate-500"/> : <ChevronDownIcon className="w-6 h-6 text-slate-500"/>}
            </div>
            {isExpanded && (
                <div className="mt-4 pt-4 border-t border-slate-200">
                    <p className="text-slate-700 whitespace-pre-wrap">{post.content}</p>
                    <div className="mt-4">
                        <h4 className="font-semibold text-slate-800 mb-2">返信 ({post.replies.length}件)</h4>
                        {post.replies.length > 0 ? (
                            <div className="space-y-3">
                                {post.replies.map(reply => (
                                    <div key={reply.id} className="bg-slate-50 p-3 rounded-md">
                                        <p className="text-sm text-slate-600">{reply.content}</p>
                                        <p className="text-xs text-slate-400 mt-1">- {reply.authorName}、{new Date(reply.createdAt).toLocaleDateString('ja-JP')}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-slate-500">まだ返信はありません。</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};


const BoardView: React.FC = () => {
    const { user } = useContext(AuthContext);
    const [posts, setPosts] = useState<Post[]>([]);
    const [isCreating, setIsCreating] = useState(false);
    const [newPostTitle, setNewPostTitle] = useState('');
    const [newPostContent, setNewPostContent] = useState('');
    
    useEffect(() => {
        const fetchPosts = async () => {
            const fetchedPosts = await api.getPosts();
            setPosts(fetchedPosts);
        };
        fetchPosts();
    }, []);

    const handleCreatePost = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !newPostTitle || !newPostContent) return;

        await api.createPost({ title: newPostTitle, content: newPostContent }, user);
        
        const updatedPosts = await api.getPosts();
        setPosts(updatedPosts);

        setNewPostTitle('');
        setNewPostContent('');
        setIsCreating(false);
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-slate-800">掲示板</h2>
                <button onClick={() => setIsCreating(!isCreating)} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-dark transition-colors">
                    <PlusIcon className="w-5 h-5 mr-2" />
                    {isCreating ? 'キャンセル' : '新規投稿'}
                </button>
            </div>

            {isCreating && (
                <div className="bg-white p-4 mb-6 rounded-lg shadow-md">
                    <form onSubmit={handleCreatePost} className="space-y-4">
                         <h3 className="text-lg font-bold text-slate-800">新しい投稿を作成</h3>
                         <div>
                            <label htmlFor="postTitle" className="block text-sm font-medium text-slate-700">タイトル</label>
                            <input type="text" id="postTitle" value={newPostTitle} onChange={e => setNewPostTitle(e.target.value)} className="mt-1 block w-full border border-slate-300 rounded-md shadow-sm p-2 focus:ring-primary focus:border-primary" required />
                         </div>
                         <div>
                             <label htmlFor="postContent" className="block text-sm font-medium text-slate-700">内容</label>
                             <textarea id="postContent" value={newPostContent} onChange={e => setNewPostContent(e.target.value)} rows={4} className="mt-1 block w-full border border-slate-300 rounded-md shadow-sm p-2 focus:ring-primary focus:border-primary" required />
                         </div>
                         <div className="flex justify-end">
                            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-dark">投稿する</button>
                         </div>
                    </form>
                </div>
            )}
            
            <div className="space-y-4">
                {posts.map(post => <PostItem key={post.id} post={post} />)}
            </div>
        </div>
    );
};

export default BoardView;