import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import ProjectManager from "@/components/admin/ProjectManager";
import ContactMessages from "@/components/admin/ContactMessages";
import SkillsManager from "@/components/admin/SkillsManager";
import SettingsManager from "@/components/admin/SettingsManager";
import CVManager from "@/components/admin/CVManager";
import ContentManager from "@/components/admin/ContentManager";
import ImageManager from "@/components/admin/ImageManager";
import ServicesManager from "@/components/admin/ServicesManager";
import BlogManager from "@/components/admin/BlogManager";

const Admin = () => {
  const { user, loading, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = useCallback(async () => {
    const { count } = await supabase
      .from("contact")
      .select("*", { count: "exact", head: true })
      .eq("status", "unread");
    setUnreadCount(count || 0);
  }, []);

  useEffect(() => {
    if (!checking) {
      fetchUnreadCount();
      const channel = supabase
        .channel("unread-messages")
        .on("postgres_changes", { event: "*", schema: "public", table: "contact" }, () => {
          fetchUnreadCount();
        })
        .subscribe();
      return () => { supabase.removeChannel(channel); };
    }
  }, [checking, fetchUnreadCount]);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        navigate("/auth");
      } else if (!isAdmin) {
        navigate("/");
      } else {
        setChecking(false);
      }
    }
  }, [user, loading, isAdmin, navigate]);

  if (loading || checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Administration</h1>
            <p className="text-muted-foreground">Gérez vos projets design et développement</p>
          </div>
          <Button variant="outline" onClick={() => navigate("/")}>
            Retour au portfolio
          </Button>
        </div>

        <Tabs defaultValue="dev" className="w-full">
          <TabsList className="grid w-full max-w-7xl grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 h-auto">
            <TabsTrigger value="dev">Projets Dev</TabsTrigger>
            <TabsTrigger value="design">Projets Design</TabsTrigger>
            <TabsTrigger value="images">Images</TabsTrigger>
            <TabsTrigger value="skills">Compétences</TabsTrigger>
            <TabsTrigger value="services">Services</TabsTrigger>
            <TabsTrigger value="blog">Blog</TabsTrigger>
            <TabsTrigger value="cv">CV</TabsTrigger>
            <TabsTrigger value="content">Contenu</TabsTrigger>
            <TabsTrigger value="messages" className="relative">
              Messages
              {unreadCount > 0 && (
                <Badge variant="destructive" className="ml-1.5 h-5 min-w-5 px-1 text-xs">
                  {unreadCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="settings">Paramètres</TabsTrigger>
          </TabsList>

          <TabsContent value="dev" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Projets de Développement</CardTitle>
                <CardDescription>
                  Gérez vos projets de développement web et applications
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ProjectManager projectType="dev" />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="design" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Projets de Design</CardTitle>
                <CardDescription>
                  Gérez vos projets de design graphique et UI/UX
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ProjectManager projectType="design" />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="images" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Gestionnaire d'images</CardTitle>
                <CardDescription>
                  Uploadez, modifiez et organisez les images de vos projets
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ImageManager />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="skills" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Compétences</CardTitle>
                <CardDescription>
                  Gérez vos compétences techniques et outils
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SkillsManager />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="services" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Services</CardTitle>
                <CardDescription>
                  Ajoutez, modifiez ou supprimez les prestations affichées dans la section Services
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ServicesManager />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="blog" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Blog</CardTitle>
                <CardDescription>
                  Créez, modifiez et publiez les articles de votre page Blog
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BlogManager />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="cv" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Mon CV</CardTitle>
                <CardDescription>
                  Éditez les informations de votre CV qui sera téléchargeable sur le site
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CVManager />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="content" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Contenu des sections</CardTitle>
                <CardDescription>
                  Modifiez le contenu des sections Hero et À propos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ContentManager />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="messages" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Messages de Contact</CardTitle>
                <CardDescription>
                  Consultez et gérez les messages reçus via le formulaire de contact
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ContactMessages />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Paramètres d'affichage</CardTitle>
                <CardDescription>
                  Configurez l'apparence et le comportement de votre portfolio
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SettingsManager />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Admin;
