import { CheckSquare } from "lucide-react";

interface HeaderProps {
  title: string;
  userRole?: 'admin' | 'viewer';
}

export function Header({ title, userRole = 'admin' }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="flex items-center justify-between h-16 px-4 md:px-6">
        {/* Mobile Logo */}
        <div className="flex items-center gap-3 md:hidden">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg gradient-accent shadow-glow">
            <CheckSquare className="h-4 w-4 text-accent-foreground" />
          </div>
          <span className="font-semibold text-foreground">{title}</span>
        </div>

        {/* Desktop Title */}
        <h1 className="hidden md:block text-xl font-semibold text-foreground">{title}</h1>

        {/* Role Badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-secondary rounded-full">
          <div className="w-2 h-2 rounded-full bg-success" />
          <span className="text-xs font-medium text-secondary-foreground capitalize">{userRole}</span>
        </div>
      </div>
    </header>
  );
}
