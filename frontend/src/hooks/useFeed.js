/** Loads the feed page by page for the chosen filter. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';

export function useFeed({ sort, mine }) {
  const [posts, setPosts] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Lets a slow response for an old filter be ignored.
  const requestId = useRef(0);

  const load = useCallback(
    async (nextCursor) => {
      const id = ++requestId.current;
      setLoading(true);
      setError('');
      try {
        const data = await api.getFeed({ sort, mine, cursor: nextCursor });
        if (id !== requestId.current) return;
        setPosts((current) => {
          if (!nextCursor) return data.posts;
          const seen = new Set(current.map((post) => post.id));
          return [...current, ...data.posts.filter((post) => !seen.has(post.id))];
        });
        setCursor(data.nextCursor);
      } catch (err) {
        if (id === requestId.current) setError(err.message);
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    },
    [sort, mine],
  );

  useEffect(() => {
    setPosts([]);
    setCursor(null);
    load(null);
  }, [load]);

  /** Applies changes to one post without reloading the feed. */
  const updatePost = useCallback((postId, changes) => {
    setPosts((current) =>
      current.map((post) => (post.id === postId ? { ...post, ...changes } : post)),
    );
  }, []);

  const addPost = useCallback((post) => setPosts((current) => [post, ...current]), []);

  return {
    posts,
    loading,
    error,
    hasMore: Boolean(cursor),
    loadMore: () => load(cursor),
    retry: () => load(cursor),
    updatePost,
    addPost,
  };
}
