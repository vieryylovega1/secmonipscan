import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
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
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "SECMON IP SCANNER" },
      { name: "description", content: "Satu konsol terpadu untuk memvalidasi reputasi alamat IP secara real-time. Sinyal ancaman dari AlienVault OTX, VirusTotal, dan AbuseIPDB" },
      { name: "author", content: "Lovable" },
      { property: "og:title", content: "SECMON IP SCANNER" },
      { property: "og:description", content: "Satu konsol terpadu untuk memvalidasi reputasi alamat IP secara real-time. Sinyal ancaman dari AlienVault OTX, VirusTotal, dan AbuseIPDB" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:site", content: "@Lovable" },
      { name: "twitter:title", content: "SECMON IP SCANNER" },
      { name: "twitter:description", content: "Satu konsol terpadu untuk memvalidasi reputasi alamat IP secara real-time. Sinyal ancaman dari AlienVault OTX, VirusTotal, dan AbuseIPDB" },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/0c41af00-8210-4ced-aec5-f7c265048f5a/id-preview-8ca02254--ddb9ea36-cb80-4286-a469-c1d1bd747a88.lovable.app-1776909837803.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/0c41af00-8210-4ced-aec5-f7c265048f5a/id-preview-8ca02254--ddb9ea36-cb80-4286-a469-c1d1bd747a88.lovable.app-1776909837803.png" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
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
      <head>
        <HeadContent />
      </head>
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
