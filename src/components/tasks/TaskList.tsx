import { useState } from "react";
import { Plus, ListTodo } from "lucide-react";
import { Task, ViewType } from "@/types";
import { TaskCard } from "./TaskCard";
import { TaskFilters } from "./TaskFilters";
import { Button } from "@/components/ui/button";
import { isToday, isThisWeek, isThisMonth } from "date-fns";

interface TaskListProps {
  tasks: Task[];
  isAdmin?: boolean;
  onStatusChange?: (taskId: string, status: 'completed' | 'rejected' | 'pending') => void;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: string) => void;
  onAddTask?: () => void;
}

export function TaskList({ 
  tasks, 
  isAdmin = false, 
  onStatusChange, 
  onEdit, 
  onDelete,
  onAddTask 
}: TaskListProps) {
  const [activeView, setActiveView] = useState<ViewType>('today');

  const filteredTasks = tasks.filter((task) => {
    const taskDate = new Date(task.start_time);
    
    switch (activeView) {
      case 'today':
        return isToday(taskDate);
      case 'week':
        return isThisWeek(taskDate);
      case 'month':
        return isThisMonth(taskDate);
      default:
        return true;
    }
  });

  return (
    <div className="space-y-4 pb-24 md:pb-6">
      {/* Filters */}
      <TaskFilters activeView={activeView} onViewChange={setActiveView} />

      {/* Task Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''}
        </p>
        {isAdmin && (
          <Button variant="outline" size="sm" onClick={onAddTask} className="hidden md:flex">
            <Plus className="h-4 w-4 mr-2" />
            Add Task
          </Button>
        )}
      </div>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
            <ListTodo className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-medium text-foreground mb-1">No tasks found</h3>
          <p className="text-sm text-muted-foreground mb-4">
            {activeView === 'today' 
              ? "No tasks scheduled for today" 
              : `No tasks for this ${activeView}`}
          </p>
          {isAdmin && (
            <Button variant="accent" size="sm" onClick={onAddTask}>
              <Plus className="h-4 w-4 mr-2" />
              Create Task
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              isAdmin={isAdmin}
              onStatusChange={onStatusChange}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}

      {/* FAB for mobile */}
      {isAdmin && (
        <Button
          variant="fab"
          size="fab"
          onClick={onAddTask}
          className="fixed bottom-20 right-4 md:hidden z-40"
        >
          <Plus className="h-6 w-6" />
        </Button>
      )}
    </div>
  );
}
