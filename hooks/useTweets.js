"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { getFeed, createTweet, toTweet } from "@/services/tweets";

const PAGE_SIZE = 20;

export function useTweets() {
  const { user } = useAuth();
  const userId = user?.id;

  const [tweets, setTweets] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!userId) return;
    let ignore = false;

    getFeed(page, PAGE_SIZE)
      .then((data) => {
        if (ignore) return;
        const loaded = data.tweets.map((dto) => toTweet(dto, userId));

        setTweets((prev) => {
          if (page === 1) return loaded;
          const seen = new Set(prev.map((t) => t.id));
          return [...prev, ...loaded.filter((t) => !seen.has(t.id))];
        });
        setHasMore(data.hasMore);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [page, userId, reloadKey]);

  async function addTweet(text) {
    const dto = await createTweet(text); // throws ApiError if it fails
    setTweets((prev) => [toTweet(dto, userId), ...prev]);
  }

  function loadMore() {
    if (loading) return;

    // Retry the same page if the last request failed
    if (error) {
      setError("");
      setLoading(true);
      setReloadKey((k) => k + 1);
      return;
    }

    if (!hasMore) return;
    setLoading(true);
    setPage((p) => p + 1);
  }

  // Likes aren't saved on the server yet - this only changes the screen.
  function toggleLike(id) {
    setTweets((prev) =>
      prev.map((t) =>
        t.id !== id
          ? t
          : { ...t, liked: !t.liked, likes: t.likes + (t.liked ? -1 : 1) },
      ),
    );
  }

  // Homework: call DELETE /api/tweets/{id}.
  function deleteTweet(id) {
    setTweets((prev) => prev.filter((t) => t.id !== id));
  }

  return {
    tweets,
    loading,
    error,
    hasMore,
    loadMore,
    addTweet,
    toggleLike,
    deleteTweet,
  };
}
