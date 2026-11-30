import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image: string | null;
  published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export type BlogPostInput = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image?: string | null;
  published: boolean;
  published_at?: string | null;
};

export const useBlogPosts = (includeDrafts = false) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["blog_posts", includeDrafts ? "all" : "published"],
    queryFn: async () => {
      let req = supabase
        .from("blog_posts")
        .select("*")
        .order("published_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false });

      if (!includeDrafts) {
        req = req.eq("published", true);
      }

      const { data, error } = await req;
      if (error) throw error;
      return (data ?? []) as BlogPost[];
    },
  });

  const createPost = useMutation({
    mutationFn: async (input: BlogPostInput) => {
      const { data, error } = await supabase
        .from("blog_posts")
        .insert({
          title: input.title,
          slug: input.slug,
          excerpt: input.excerpt,
          content: input.content,
          cover_image: input.cover_image || null,
          published: input.published,
          published_at: input.published ? (input.published_at ?? new Date().toISOString()) : null,
        })
        .select()
        .single();
      if (error) throw error;
      return data as BlogPost;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blog_posts"] });
    },
  });

  const updatePost = useMutation({
    mutationFn: async ({ id, ...input }: BlogPostInput & { id: string }) => {
      const { data, error } = await supabase
        .from("blog_posts")
        .update({
          title: input.title,
          slug: input.slug,
          excerpt: input.excerpt,
          content: input.content,
          cover_image: input.cover_image || null,
          published: input.published,
          published_at: input.published ? (input.published_at ?? new Date().toISOString()) : null,
        })
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data as BlogPost;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blog_posts"] });
    },
  });

  const deletePost = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("blog_posts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blog_posts"] });
    },
  });

  return {
    posts: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
    createPost,
    updatePost,
    deletePost,
  };
};

export const useBlogPostBySlug = (slug: string | undefined) => {
  return useQuery({
    queryKey: ["blog_post", slug],
    enabled: Boolean(slug),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .eq("slug", slug!)
        .maybeSingle();
      if (error) throw error;
      return (data ?? null) as BlogPost | null;
    },
  });
};