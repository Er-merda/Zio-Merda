import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { 
  Sidebar, 
  SidebarContent, 
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarGroupLabel, 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger
} from "@/components/ui/sidebar";
import { 
  Home, 
  Upload, 
  FileText, 
  WalletCards, 
  Archive, 
  PieChart, 
  User, 
  HelpCircle,
  FileCheck
} from "lucide-react";
import { cn } from "@/lib/utils";

const menuItems = [
  { title: "Dashboard", url: "/", icon: Home },
  { title: "Carica Documenti", url: "/upload", icon: Upload },
  { title: "Spese", url: "/expenses", icon: WalletCards },
  { title: "Archivio", url: "/archive", icon: Archive },
  { title: "Riepilogo 730", url: "/summary", icon: PieChart },
  { title: "Profilo", url: "/profile", icon: User },
  { title: "FAQ & Aiuto", url: "/faq", icon: HelpCircle },
];

function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar variant="inset" className="border-r-0 shadow-lg">
      <SidebarHeader className="p-6">
        <div className="flex items-center gap-3">
          <div className="bg-white text-primary p-2 rounded-xl shadow-sm">
            <FileCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold font-display text-white tracking-tight leading-none">Modello 730</h2>
            <p className="text-primary-foreground/80 text-xs mt-0.5">Dichiarazione 2025</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-primary-foreground/60 text-xs font-semibold uppercase tracking-wider mb-2 px-6">Menu Principale</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="px-3">
              {menuItems.map((item) => {
                const isActive = location === item.url;
                return (
                  <SidebarMenuItem key={item.title} className="mb-1">
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      className={cn(
                        "rounded-xl transition-all duration-200 h-11",
                        isActive 
                          ? "bg-white text-primary shadow-sm font-semibold" 
                          : "text-white hover:bg-white/10 hover:text-white"
                      )}
                    >
                      <Link href={item.url} className="flex items-center gap-3 px-3">
                        <item.icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-primary-foreground/80")} />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  const style = {
    "--sidebar-width": "17rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <div className="flex flex-col flex-1 w-full overflow-hidden">
          <header className="flex h-16 shrink-0 items-center gap-2 border-b border-border/40 bg-white/50 backdrop-blur-xl px-6 z-10 sticky top-0">
            <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
            <div className="w-px h-6 bg-border mx-2" />
            <h1 className="font-display font-semibold text-lg text-foreground">Portale Fiscale</h1>
          </header>
          <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
            <div className="max-w-6xl mx-auto w-full">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
