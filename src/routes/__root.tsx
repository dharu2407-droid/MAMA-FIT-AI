import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center glass rounded-3xl p-10">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">This little one wandered off.</p>
        <div className="mt-6">
          <Link to="/" className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-glow">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#ffd6e3" },
      { title: "MamaFit AI — Pregnancy Wellness" },
      { name: "description", content: "Your  AI-powered pregnancy wellness companion. Track water, nutrition, steps, and get a guidance" },
      { property: "og:title", content: "MamaFit AI — Pregnancy Wellness" },
      { property: "og:description", content: "Your  AI-powered pregnancy wellness companion. Track water, nutrition, steps, and get a guidance" },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "MamaFit AI — Pregnancy Wellness" },
      { name: "twitter:description", content: "Your  AI-powered pregnancy wellness companion. Track water, nutrition, steps, and get a guidance" },
      { property: "og:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/bMwZlRmjPSOpChC50yb7N7scfK63/social-images/social-1778184763306-WhatsApp_Image_2026-05-03_at_5.24.41_PM.webp" },
      { name: "twitter:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/bMwZlRmjPSOpChC50yb7N7scfK63/social-images/social-1778184763306-WhatsApp_Image_2026-05-03_at_5.24.41_PM.webp" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              name: "MamaFit AI",
              description: "An AI-powered pregnancy wellness companion.",
              url: "https://radiant-mama-ai.lovable.app/",
            },
            {
              "@type": "WebSite",
              name: "MamaFit AI — Pregnancy Wellness",
              description: "Your AI-powered pregnancy wellness companion. Track water, nutrition, steps, and get gentle guidance.",
              url: "https://radiant-mama-ai.lovable.app/",
            },
            {
              "@type": "Service",
              name: "MamaFit AI Pregnancy Wellness Companion",
              description: "AI-guided pregnancy wellness service offering hydration tracking, nutrition logging, activity monitoring, prenatal exercise guidance, and personalized AI coaching.",
              provider: { "@type": "Organization", name: "MamaFit AI" },
              serviceType: "Health and wellness application",
              audience: { "@type": "PeopleAudience", audienceType: "Pregnant women" },
            },
          ],
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><HeadContent /></head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return <Outlet />;
}
