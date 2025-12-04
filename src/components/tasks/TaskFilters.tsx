import { Calendar, CalendarDays, CalendarRange, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ViewType } from "@/types";
import { cn } from "@/lib/utils";

interface TaskFiltersProps {
  activeView: ViewType;
  onViewChange: (view: ViewType) => void;
}

const viewOptions: { id: ViewType; label: string; icon: React.ElementType }[] = [
  { id: 'today', label: 'Today', icon: Calendar },
  { id: 'week', label: 'Week', icon: CalendarDays },
  { id: 'month', label: 'Month', icon: CalendarRange },
  { id: 'custom', label: 'Custom', icon: Filter },
];

export function TaskFilters({ activeView, onViewChange }: TaskFiltersProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {viewOptions.map((option) => {
        const Icon = option.icon;
        const isActive = activeView === option.id;
        
        return (
          <Button
            key={option.id}
            variant={isActive ? "default" : "outline"}
            size="sm"
            onClick={() => onViewChange(option.id)}
            className={cn(
              "flex-shrink-0 gap-2",
              isActive && "shadow-sm"
            )}
          >
            <Icon className="h-4 w-4" />
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}
