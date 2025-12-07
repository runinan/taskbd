import { useState, useMemo } from "react";
import { Plus, ListTodo, ChevronLeft, ChevronRight } from "lucide-react";
import { Task, ViewType, TaskStatus } from "@/types";
import { TaskCard } from "./TaskCard";
import { TaskFilters } from "./TaskFilters";
import { Button } from "@/components/ui/button";
import {
  isToday,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  startOfMonth,
  endOfMonth,
  format,
  isSameDay,
  isWithinInterval,
  startOfDay,
  endOfDay,
  addWeeks,
  addMonths,
  isSameMonth
} from "date-fns";
import { cn } from "@/lib/utils";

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
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined
  });

  // Navigation offsets for week/month views
  const [weekOffset, setWeekOffset] = useState(0);
  const [monthOffset, setMonthOffset] = useState(0);

  // Reset offsets when switching views
  const handleViewChange = (view: ViewType) => {
    setActiveView(view);
    if (view !== activeView) {
      setWeekOffset(0);
      setMonthOffset(0);
    }
  };

  // Calculate base dates for week/month views
  const currentWeekBase = useMemo(() => addWeeks(new Date(), weekOffset), [weekOffset]);
  const currentMonthBase = useMemo(() => addMonths(new Date(), monthOffset), [monthOffset]);

  // Week view data with offset
  const weekDays = useMemo(() => {
    const start = startOfWeek(currentWeekBase, { weekStartsOn: 0 });
    const end = endOfWeek(currentWeekBase, { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [currentWeekBase]);

  // Month view data with offset
  const monthDays = useMemo(() => {
    const start = startOfMonth(currentMonthBase);
    const end = endOfMonth(currentMonthBase);
    return eachDayOfInterval({ start, end });
  }, [currentMonthBase]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const taskDate = new Date(task.start_time);

      // Status filter
      if (statusFilter !== 'all' && task.status !== statusFilter) {
        return false;
      }

      // Date filter based on view
      switch (activeView) {
        case 'today':
          return isToday(taskDate);
        case 'week':
          return isWithinInterval(taskDate, {
            start: startOfWeek(currentWeekBase, { weekStartsOn: 0 }),
            end: endOfWeek(currentWeekBase, { weekStartsOn: 0 })
          });
        case 'month':
          return isSameMonth(taskDate, currentMonthBase);
        case 'custom':
          if (dateRange.from && dateRange.to) {
            return isWithinInterval(taskDate, {
              start: startOfDay(dateRange.from),
              end: endOfDay(dateRange.to)
            });
          }
          return true;
        default:
          return true;
      }
    });
  }, [tasks, activeView, statusFilter, dateRange, currentWeekBase, currentMonthBase]);

  const getTasksForDay = (day: Date) => {
    return tasks.filter(task => {
      const taskDate = new Date(task.start_time);
      const statusMatch = statusFilter === 'all' || task.status === statusFilter;
      return isSameDay(taskDate, day) && statusMatch;
    });
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'completed': return 'bg-green-500';
      case 'rejected': return 'bg-red-500';
      default: return 'bg-yellow-500';
    }
  };

  const getStatusBgLight = (status: TaskStatus) => {
    switch (status) {
      case 'completed': return 'bg-green-500/20 text-green-700 dark:text-green-300';
      case 'rejected': return 'bg-red-500/20 text-red-700 dark:text-red-300';
      default: return 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-300';
    }
  };

  return (
    <div className="space-y-4 pb-24 md:pb-6">
      {/* Filters */}
      <TaskFilters
        activeView={activeView}
        onViewChange={handleViewChange}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
      />

      {/* Task Count & Add Button */}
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

      {/* Week View */}
      {activeView === 'week' && (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          {/* Week Navigation Header */}
          <div className="flex items-center justify-between p-3 border-b bg-muted/30">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setWeekOffset(weekOffset - 1)}
              className="h-8 w-8 p-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="text-center">
              <p className="text-sm font-medium">
                {format(weekDays[0], "MMM d")} - {format(weekDays[6], "MMM d, yyyy")}
              </p>
              {weekOffset === 0 && (
                <p className="text-xs text-muted-foreground">This Week</p>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setWeekOffset(weekOffset + 1)}
              className="h-8 w-8 p-0"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-7 divide-x divide-border">
            {weekDays.map((day) => {
              const dayTasks = getTasksForDay(day);
              const isCurrentDay = isToday(day);

              return (
                <div
                  key={day.toISOString()}
                  className={cn(
                    "p-2 md:p-3 min-h-[100px] md:min-h-[120px]",
                    isCurrentDay && "bg-primary/5"
                  )}
                >
                  <div className="text-center mb-2">
                    <p className="text-xs text-muted-foreground">{format(day, "EEE")}</p>
                    <p className={cn(
                      "text-sm md:text-base font-medium",
                      isCurrentDay && "text-primary"
                    )}>
                      {format(day, "d")}
                    </p>
                  </div>

                  {dayTasks.length > 0 ? (
                    <div className="space-y-1">
                      {dayTasks.slice(0, 3).map((task) => (
                        <div
                          key={task.id}
                          className={cn(
                            "text-xs p-1 rounded truncate cursor-pointer hover:opacity-80",
                            getStatusColor(task.status),
                            "text-white"
                          )}
                          onClick={() => onEdit?.(task)}
                        >
                          {task.name}
                        </div>
                      ))}
                      {dayTasks.length > 3 && (
                        <p className="text-xs text-muted-foreground text-center">
                          +{dayTasks.length - 3} more
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground text-center">-</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Month View - Calendar Grid */}
      {activeView === 'month' && (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          {/* Month Navigation Header */}
          <div className="flex items-center justify-between p-3 border-b bg-muted/30">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMonthOffset(monthOffset - 1)}
              className="h-8 w-8 p-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="text-center">
              <p className="text-sm font-medium">
                {format(currentMonthBase, "MMMM yyyy")}
              </p>
              {monthOffset === 0 && (
                <p className="text-xs text-muted-foreground">This Month</p>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMonthOffset(monthOffset + 1)}
              className="h-8 w-8 p-0"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 divide-x divide-border border-b bg-muted/20">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="p-2 text-center">
                <p className="text-xs font-medium text-muted-foreground">{day}</p>
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 divide-x divide-border">
            {/* Empty cells for days before month starts */}
            {Array.from({ length: monthDays[0]?.getDay() || 0 }).map((_, i) => (
              <div key={`empty-${i}`} className="p-1.5 md:p-2 min-h-[70px] md:min-h-[90px] bg-muted/10 border-b" />
            ))}

            {/* Month days */}
            {monthDays.map((day) => {
              const dayTasks = getTasksForDay(day);
              const isCurrentDay = isToday(day);

              return (
                <div
                  key={day.toISOString()}
                  className={cn(
                    "p-1.5 md:p-2 min-h-[70px] md:min-h-[90px] border-b cursor-pointer hover:bg-muted/20 transition-colors",
                    isCurrentDay && "bg-primary/5"
                  )}
                >
                  <div className="flex items-center justify-between mb-1">
                    <p className={cn(
                      "text-xs md:text-sm font-medium",
                      isCurrentDay ? "text-primary" : "text-foreground"
                    )}>
                      {format(day, "d")}
                    </p>
                    {dayTasks.length > 0 && (
                      <span className="text-[10px] px-1 py-0.5 rounded bg-primary/10 text-primary font-medium">
                        {dayTasks.length}
                      </span>
                    )}
                  </div>

                  {dayTasks.length > 0 && (
                    <div className="space-y-0.5">
                      {dayTasks.slice(0, 2).map((task) => (
                        <div
                          key={task.id}
                          className={cn(
                            "text-[10px] md:text-xs px-1 py-0.5 rounded truncate cursor-pointer hover:opacity-80 transition-opacity",
                            getStatusBgLight(task.status)
                          )}
                          onClick={(e) => {
                            e.stopPropagation();
                            onEdit?.(task);
                          }}
                        >
                          {task.name}
                        </div>
                      ))}
                      {dayTasks.length > 2 && (
                        <p className="text-[10px] text-muted-foreground pl-1">
                          +{dayTasks.length - 2} more
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Today/Custom View - Card List */}
      {(activeView === 'today' || activeView === 'custom') && (
        <>
          {filteredTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
                <ListTodo className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-medium text-foreground mb-1">No tasks found</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {activeView === 'today'
                  ? "No tasks scheduled for today"
                  : "No tasks match your filters"}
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
        </>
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

