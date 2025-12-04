import { format } from "date-fns";
import { Clock, Building2, MoreVertical, CheckCircle2, XCircle, RotateCcw } from "lucide-react";
import { Task } from "@/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TaskCardProps {
  task: Task;
  isAdmin?: boolean;
  onStatusChange?: (taskId: string, status: 'completed' | 'rejected' | 'pending') => void;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: string) => void;
}

export function TaskCard({ task, isAdmin = false, onStatusChange, onEdit, onDelete }: TaskCardProps) {
  const startTime = new Date(task.start_time);
  const endTime = new Date(task.end_time);

  return (
    <div className={cn(
      "bg-card rounded-xl border shadow-card p-4 animate-slide-up transition-all duration-200 hover:shadow-elevated",
      task.status === 'completed' && "border-success/30 bg-success/5",
      task.status === 'rejected' && "border-destructive/30 bg-destructive/5",
      task.status === 'pending' && "border-warning/30"
    )}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          {/* Status Badge & Title */}
          <div className="flex items-center gap-2 mb-2">
            <span className={cn(
              "text-xs px-2 py-0.5 rounded-full font-medium capitalize border",
              task.status === 'completed' && "status-completed",
              task.status === 'rejected' && "status-rejected",
              task.status === 'pending' && "status-pending"
            )}>
              {task.status}
            </span>
            {task.recurrence !== 'none' && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground capitalize">
                {task.recurrence}
              </span>
            )}
          </div>
          
          <h3 className="font-semibold text-foreground truncate mb-1">
            {task.name}
          </h3>
          
          {task.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
              {task.description}
            </p>
          )}

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5" />
              <span>{task.department?.name || 'No dept'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              <span>
                {format(startTime, 'HH:mm')} - {format(endTime, 'HH:mm')}
              </span>
            </div>
            <span className="text-muted-foreground/70">
              {task.duration_minutes} min
            </span>
          </div>
        </div>

        {/* Actions */}
        {isAdmin && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-popover">
              {task.status !== 'completed' && (
                <DropdownMenuItem 
                  onClick={() => onStatusChange?.(task.id, 'completed')}
                  className="text-success focus:text-success"
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Mark Completed
                </DropdownMenuItem>
              )}
              {task.status !== 'rejected' && (
                <DropdownMenuItem 
                  onClick={() => onStatusChange?.(task.id, 'rejected')}
                  className="text-destructive focus:text-destructive"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Mark Rejected
                </DropdownMenuItem>
              )}
              {task.status !== 'pending' && (
                <DropdownMenuItem onClick={() => onStatusChange?.(task.id, 'pending')}>
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset to Pending
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => onEdit?.(task)}>
                Edit Task
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onDelete?.(task.id)}
                className="text-destructive focus:text-destructive"
              >
                Delete Task
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Date */}
      <div className="mt-3 pt-3 border-t border-border">
        <p className="text-xs text-muted-foreground">
          {format(startTime, 'EEEE, MMM d, yyyy')}
        </p>
      </div>
    </div>
  );
}
