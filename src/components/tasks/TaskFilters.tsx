import { useState } from "react";
import { Calendar, CalendarDays, CalendarRange, ChevronDown, CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ViewType, TaskStatus } from "@/types";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Calendar as CalendarPicker } from "@/components/ui/calendar";
import { format } from "date-fns";

interface TaskFiltersProps {
  activeView: ViewType;
  onViewChange: (view: ViewType) => void;
  statusFilter: TaskStatus | 'all';
  onStatusChange: (status: TaskStatus | 'all') => void;
  dateRange: { from: Date | undefined; to: Date | undefined };
  onDateRangeChange: (range: { from: Date | undefined; to: Date | undefined }) => void;
}

const viewOptions: { id: ViewType; label: string; shortLabel: string; icon: React.ElementType }[] = [
  { id: 'today', label: 'Today', shortLabel: 'Day', icon: Calendar },
  { id: 'week', label: 'Week', shortLabel: 'Wk', icon: CalendarDays },
  { id: 'month', label: 'Month', shortLabel: 'Mo', icon: CalendarRange },
];

const statusOptions: { id: TaskStatus | 'all'; label: string; shortLabel: string; color: string }[] = [
  { id: 'all', label: 'All Status', shortLabel: 'All', color: 'bg-gray-500' },
  { id: 'pending', label: 'Pending', shortLabel: 'Pend', color: 'bg-yellow-500' },
  { id: 'completed', label: 'Completed', shortLabel: 'Done', color: 'bg-green-500' },
  { id: 'rejected', label: 'Rejected', shortLabel: 'Rej', color: 'bg-red-500' },
];

export function TaskFilters({
  activeView,
  onViewChange,
  statusFilter,
  onStatusChange,
  dateRange,
  onDateRangeChange
}: TaskFiltersProps) {
  const [isDateRangeOpen, setIsDateRangeOpen] = useState(false);
  const [selectingDate, setSelectingDate] = useState<'from' | 'to'>('from');
  const currentStatus = statusOptions.find(s => s.id === statusFilter) || statusOptions[0];

  return (
    <div className="flex flex-wrap gap-2 pb-2">
      {/* View Buttons */}
      <div className="flex gap-1">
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
                "gap-1 text-xs px-2 h-8",
                isActive && "shadow-sm"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="sm:hidden">{option.shortLabel}</span>
              <span className="hidden sm:inline">{option.label}</span>
            </Button>
          );
        })}
      </div>

      {/* Status Filter Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1 text-xs px-2 h-8">
            <div className={cn("w-2 h-2 rounded-full flex-shrink-0", currentStatus.color)} />
            <span className="sm:hidden">{currentStatus.shortLabel}</span>
            <span className="hidden sm:inline">{currentStatus.label}</span>
            <ChevronDown className="h-3 w-3 flex-shrink-0" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-36">
          {statusOptions.map((option) => (
            <DropdownMenuItem
              key={option.id}
              onClick={() => onStatusChange(option.id)}
              className={cn(statusFilter === option.id && "bg-accent")}
            >
              <div className={cn("w-2 h-2 rounded-full mr-2", option.color)} />
              {option.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Date Range Button */}
      <Button
        variant={activeView === 'custom' ? "default" : "outline"}
        size="sm"
        className="gap-1 text-xs px-2 h-8"
        onClick={() => {
          onViewChange('custom');
          setIsDateRangeOpen(true);
        }}
      >
        <CalendarIcon className="h-3.5 w-3.5" />
        {dateRange.from && dateRange.to ? (
          <span className="max-w-[80px] truncate">
            {format(dateRange.from, "d/M")} - {format(dateRange.to, "d/M")}
          </span>
        ) : (
          "Range"
        )}
      </Button>

      {/* Date Range Modal - Mobile Friendly */}
      <Dialog open={isDateRangeOpen} onOpenChange={setIsDateRangeOpen}>
        <DialogContent className="max-w-sm mx-auto p-0 gap-0">
          <DialogHeader className="p-4 pb-2">
            <DialogTitle className="text-base">Select Date Range</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Choose start and end dates to filter tasks
            </DialogDescription>
          </DialogHeader>

          {/* Date Toggle Tabs */}
          <div className="flex border-b">
            <button
              onClick={() => setSelectingDate('from')}
              className={cn(
                "flex-1 py-2 text-sm font-medium border-b-2 transition-colors",
                selectingDate === 'from'
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground"
              )}
            >
              From: {dateRange.from ? format(dateRange.from, "MMM d") : "Select"}
            </button>
            <button
              onClick={() => setSelectingDate('to')}
              className={cn(
                "flex-1 py-2 text-sm font-medium border-b-2 transition-colors",
                selectingDate === 'to'
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground"
              )}
            >
              To: {dateRange.to ? format(dateRange.to, "MMM d") : "Select"}
            </button>
          </div>

          {/* Single Calendar */}
          <div className="p-2 flex justify-center">
            <CalendarPicker
              mode="single"
              selected={selectingDate === 'from' ? dateRange.from : dateRange.to}
              onSelect={(date) => {
                if (selectingDate === 'from') {
                  onDateRangeChange({ ...dateRange, from: date });
                  setSelectingDate('to');
                } else {
                  onDateRangeChange({ ...dateRange, to: date });
                }
              }}
              className="rounded-md"
            />
          </div>

          {/* Actions */}
          <div className="p-3 border-t flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => {
                onDateRangeChange({ from: undefined, to: undefined });
              }}
            >
              Clear
            </Button>
            <Button
              size="sm"
              className="flex-1"
              onClick={() => setIsDateRangeOpen(false)}
              disabled={!dateRange.from || !dateRange.to}
            >
              Apply
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
