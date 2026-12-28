"use client";
// Demo memory shared by creator and agency views: survives in-app navigation, lost on refresh.
import { useState } from "react";
import { samplePosts, type Post } from "../../community-data";

const saved = new Map<string, Post[]>();

export function usePosts(slug: string, agency: string) {
  const [posts, set] = useState(() => saved.get(slug) ?? samplePosts(agency));
  const setPosts = (change: (all: Post[]) => Post[]) => set((all) => {
    const next = change(all);
    saved.set(slug, next);
    return next;
  });
  return [posts, setPosts] as const;
}
