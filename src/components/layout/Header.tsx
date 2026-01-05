import { Sparkles, ShoppingBag } from "lucide-react";

export const Header = () => {
  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent-foreground shadow-lg">
            <Sparkles className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground">StyleSense AI</h1>
            <p className="text-xs text-muted-foreground">Your Personal Fashion Advisor</p>
          </div>
        </div>

        <a
          href="https://www.amazon.com/Womens-Fashion/b?ie=UTF8&node=7147440011"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border text-sm font-medium text-muted-foreground hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-all duration-200"
        >
          <ShoppingBag className="h-4 w-4" />
          <span className="hidden sm:inline">Shop Amazon</span>
        </a>
      </div>
    </header>
  );
};
