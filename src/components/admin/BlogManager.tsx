import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, Loader2, ExternalLink, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { useBlogPosts, type BlogPost } from "@/hooks/useBlogPosts";
import { slugify } from "@/lib/slugify";
import RichTextEditor from "./RichTextEditor";
import StoragePicker from "./project-dialog/StoragePicker";

interface FormState {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image: string;
  published: boolean;
  published_at: string | null;
}

const EMPTY_FORM: FormState = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  cover_image: "",
  published: true,
  published_at: null,
};

type PostFilter = "all" | "published" | "draft";

const FILTERS: { value: PostFilter; label: string }[] = [
  { value: "all", label: "Tous" },
  { value: "published", label: "Publiés" },
  { value: "draft", label: "Brouillons" },
];

const BlogManager = () => {
  const { posts, isLoading, createPost, updatePost, deletePost } = useBlogPosts(true);
  const [filter, setFilter] = useState<PostFilter>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const openCreate = () => {
    setEditing(null);
    setSlugTouched(false);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };

  const openEdit = (post: BlogPost) => {
    setEditing(post);
    setSlugTouched(true);
    setForm({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      cover_image: post.cover_image ?? "",
      published: post.published,
      published_at: post.published_at,
    });
    setDialogOpen(true);
  };

  const handleTitleChange = (title: string) => {
    setForm((prev) => ({
      ...prev,
      title,
      slug: slugTouched ? prev.slug : slugify(title),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = form.title.trim();
    const slug = slugify(form.slug.trim() || title);
    if (!title) {
      toast.error("Le titre est requis");
      return;
    }
    if (!slug) {
      toast.error("Le slug est invalide");
      return;
    }

    try {
      if (editing) {
        await updatePost.mutateAsync({
          id: editing.id,
          title,
          slug,
          excerpt: form.excerpt.trim(),
          content: form.content,
          cover_image: form.cover_image.trim() || null,
          published: form.published,
          published_at: form.published ? (form.published_at ?? new Date().toISOString()) : null,
        });
        toast.success("Article modifié");
      } else {
        await createPost.mutateAsync({
          title,
          slug,
          excerpt: form.excerpt.trim(),
          content: form.content,
          cover_image: form.cover_image.trim() || null,
          published: form.published,
        });
        toast.success("Article créé");
      }
      setDialogOpen(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erreur lors de l'enregistrement";
      if (message.includes("duplicate key") || message.includes("blog_posts_slug_key")) {
        toast.error("Un article utilise déjà cette URL (slug). Modifiez le slug.");
      } else {
        toast.error(message);
      }
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deletePost.mutateAsync(deleteTarget.id);
      toast.success("Article supprimé");
    } catch {
      toast.error("Erreur lors de la suppression");
    } finally {
      setDeleteTarget(null);
    }
  };

  const isSaving = createPost.isPending || updatePost.isPending;

  const counts = {
    all: posts.length,
    published: posts.filter((p) => p.published).length,
    draft: posts.filter((p) => !p.published).length,
  };

  const visiblePosts = posts.filter((post) =>
    filter === "all" ? true : filter === "published" ? post.published : !post.published,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Nouvel article
        </Button>
        <Button variant="outline" asChild>
          <Link to="/blog" target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-4 w-4 mr-2" />
            Voir la page Blog
          </Link>
        </Button>
      </div>

      <div
        role="tablist"
        aria-label="Filtrer les articles"
        className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-border bg-muted/40 p-1"
      >
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={filter === value}
            onClick={() => setFilter(value)}
            className={
              "rounded-md px-3 py-1.5 text-sm font-medium transition-colors " +
              (filter === value
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground")
            }
          >
            {label}
            <span className="ml-1.5 text-xs text-muted-foreground">{counts[value]}</span>
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : posts.length === 0 ? (
        <p className="text-center text-muted-foreground py-12">
          Aucun article pour le moment. Cliquez sur « Nouvel article » pour commencer.
        </p>
      ) : visiblePosts.length === 0 ? (
        <p className="text-center text-muted-foreground py-12">
          {filter === "published"
            ? "Aucun article publié pour le moment."
            : "Aucun brouillon pour le moment."}
        </p>
      ) : (
        <div className="space-y-3">
          {visiblePosts.map((post) => (
            <div
              key={post.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border border-border bg-card"
            >
              <div className="flex items-start gap-4 min-w-0">
                {post.cover_image && (
                  <img
                    src={post.cover_image}
                    alt={post.title}
                    className="w-20 h-14 object-cover rounded-md shrink-0 border border-border"
                  />
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold truncate">{post.title}</h3>
                    <Badge variant={post.published ? "default" : "secondary"}>
                      {post.published ? "Publié" : "Brouillon"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-1 mt-0.5">
                    {post.excerpt || `/blog/${post.slug}`}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(post.published_at ?? post.created_at).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {post.published && (
                  <Button variant="ghost" size="icon" asChild title="Voir l'article">
                    <Link to={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  </Button>
                )}
                <Button variant="outline" size="icon" onClick={() => openEdit(post)} title="Modifier">
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => setDeleteTarget(post)}
                  title="Supprimer"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Modifier l'article" : "Nouvel article"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="blog-title">Titre *</Label>
              <Input
                id="blog-title"
                value={form.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Titre de l'article"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="blog-slug">URL (slug) *</Label>
              <Input
                id="blog-slug"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm((prev) => ({ ...prev, slug: e.target.value }));
                }}
                placeholder="mon-premier-article"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="blog-excerpt">Extrait</Label>
              <Textarea
                id="blog-excerpt"
                value={form.excerpt}
                onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
                placeholder="Court résumé affiché sur la page Blog"
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="blog-cover">Image de couverture</Label>
              <div className="flex gap-2">
                <Input
                  id="blog-cover"
                  value={form.cover_image}
                  onChange={(e) => setForm((prev) => ({ ...prev, cover_image: e.target.value }))}
                  placeholder="https://..."
                />
                <Button type="button" variant="outline" onClick={() => setPickerOpen(true)}>
                  <ImageIcon className="h-4 w-4 mr-2" />
                  Images
                </Button>
              </div>
              {form.cover_image && (
                <img
                  src={form.cover_image}
                  alt="Aperçu"
                  className="h-32 w-auto rounded-md border border-border object-cover mt-2"
                />
              )}
            </div>

            <div className="space-y-2">
              <Label>Contenu</Label>
              <RichTextEditor
                content={form.content}
                onChange={(content) => setForm((prev) => ({ ...prev, content }))}
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <Label htmlFor="blog-published" className="cursor-pointer">
                  Publier l'article
                </Label>
                <p className="text-xs text-muted-foreground">
                  Visible sur la page Blog si activé, sinon enregistré en brouillon
                </p>
              </div>
              <Switch
                id="blog-published"
                checked={form.published}
                onCheckedChange={(published) => setForm((prev) => ({ ...prev, published }))}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {editing ? "Enregistrer" : "Créer l'article"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <StoragePicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        title="Choisir une image de couverture"
        onPick={(url) => {
          setForm((prev) => ({ ...prev, cover_image: url }));
          setPickerOpen(false);
        }}
      />

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cet article ?</AlertDialogTitle>
            <AlertDialogDescription>
              L'article « {deleteTarget?.title} » sera définitivement supprimé.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Supprimer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default BlogManager;