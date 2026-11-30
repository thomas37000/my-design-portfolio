import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Loader2 } from "lucide-react";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { useBlogPostBySlug } from "@/hooks/useBlogPosts";

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: post, isLoading } = useBlogPostBySlug(slug);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 pt-28 pb-20 max-w-4xl">
        <Button variant="ghost" asChild className="mb-8 -ml-3">
          <Link to="/blog">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour au blog
          </Link>
        </Button>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !post ? (
          <div className="text-center py-20 space-y-4">
            <h1 className="text-2xl font-bold">Article introuvable</h1>
            <Button asChild>
              <Link to="/blog">Retourner au blog</Link>
            </Button>
          </div>
        ) : (
          <article>
            <header className="mb-8">
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                <Calendar className="h-4 w-4" />
                <time dateTime={post.published_at ?? post.created_at}>
                  {new Date(post.published_at ?? post.created_at).toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </time>
              </div>
              <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-4">{post.title}</h1>
              {post.excerpt && <p className="text-lg text-muted-foreground">{post.excerpt}</p>}
            </header>

            {post.cover_image && (
              <div className="mb-10 overflow-hidden rounded-xl border border-border bg-muted">
                <img
                  src={post.cover_image}
                  alt={post.title}
                  className="w-full max-h-[520px] object-cover"
                />
              </div>
            )}

            <div
              className="prose prose-neutral dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </article>
        )}
      </main>
    </div>
  );
};

export default BlogPost;