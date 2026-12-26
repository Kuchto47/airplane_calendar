import { Geist_Mono, Montserrat } from "next/font/google"

import "@/globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Analytics } from "@vercel/analytics/next";
import { AuthKitProvider } from "@workos-inc/authkit-nextjs/components";
import { NavAuth } from "@/components/nav-auth";
import { SuperAdminButtons } from "@/components/super-admin-buttons";

const montserrat = Montserrat({subsets:['latin'],variable:'--font-sans'})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", montserrat.variable)}
    >
      <body>
        <AuthKitProvider>
          <ThemeProvider>
            <SidebarProvider>
              <Sidebar>
                <SidebarHeader />
                <SidebarContent>
                  <SidebarGroup />
                  <SidebarGroup />
                </SidebarContent>
                <SidebarFooter>
                  <SuperAdminButtons />
                  <NavAuth />
                </SidebarFooter>
              </Sidebar>
              <main>
                <SidebarTrigger />
                {children}
              </main>
            </SidebarProvider>
          </ThemeProvider>
        </AuthKitProvider>
        <Analytics/>
      </body>
    </html>
  )
}
