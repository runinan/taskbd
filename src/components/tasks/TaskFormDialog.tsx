import { useState, useEffect } from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TimePicker } from "@/components/ui/time-picker";
import { cn } from "@/lib/utils";
import { Department, RecurrenceType, Task } from "@/types";
import { toast } from "sonner";

export interface TaskFormData {
  name: string;
  description: string;
  department_id: string;
  start_date: Date;
  start_time: string;
  end_date: Date;
  end_time: string;
  recurrence: RecurrenceType;
  recurrence_end_date?: Date;
}

interface TaskFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  departments: Department[];
  task?: Task | null;
  allTasks?: Task[]; // For calculating recurrence end date when editing
  onSubmit: (data: TaskFormData) => void;
}

export function TaskFormDialog({ open, onOpenChange, departments, task, allTasks = [], onSubmit }: TaskFormDialogProps) {
  // Calculate recurrence end date from related tasks when editing
  const getRecurrenceEndDate = (): Date | undefined => {
    if (!task || task.recurrence === 'none' || allTasks.length === 0) return undefined;

    // Find all tasks with same name, department, and recurrence
    const relatedTasks = allTasks.filter(t =>
      t.name === task.name &&
      t.department_id === task.department_id &&
      t.recurrence === task.recurrence
    );

    if (relatedTasks.length === 0) return undefined;

    // Get the latest task start date
    const lastTask = relatedTasks.reduce((latest, t) =>
      new Date(t.start_time) > new Date(latest.start_time) ? t : latest
    );

    return new Date(lastTask.start_time);
  };

  const [formData, setFormData] = useState<TaskFormData>({
    name: task?.name || '',
    description: task?.description || '',
    department_id: task?.department_id || '',
    start_date: task ? new Date(task.start_time) : new Date(),
    start_time: task ? format(new Date(task.start_time), 'HH:mm') : '09:00',
    end_date: task ? new Date(task.end_time) : new Date(),
    end_time: task ? format(new Date(task.end_time), 'HH:mm') : '10:00',
    recurrence: task?.recurrence || 'none',
    recurrence_end_date: getRecurrenceEndDate(),
  });

  // Reset form when dialog opens or task changes
  useEffect(() => {
    // Calculate recurrence end date from related tasks
    const calcRecurrenceEndDate = (): Date | undefined => {
      if (!task || task.recurrence === 'none' || allTasks.length === 0) return undefined;

      const relatedTasks = allTasks.filter(t =>
        t.name === task.name &&
        t.department_id === task.department_id &&
        t.recurrence === task.recurrence
      );

      if (relatedTasks.length === 0) return undefined;

      const lastTask = relatedTasks.reduce((latest, t) =>
        new Date(t.start_time) > new Date(latest.start_time) ? t : latest
      );

      return new Date(lastTask.start_time);
    };

    // Only update if dialog is open
    if (!open) return;

    // Set form data based on whether we're editing or creating
    if (task) {
      // Editing existing task
      setFormData({
        name: task.name,
        description: task.description || '',
        department_id: task.department_id,
        start_date: new Date(task.start_time),
        start_time: format(new Date(task.start_time), 'HH:mm'),
        end_date: new Date(task.end_time),
        end_time: format(new Date(task.end_time), 'HH:mm'),
        recurrence: task.recurrence,
        recurrence_end_date: calcRecurrenceEndDate(),
      });
    } else {
      // Creating new task - reset to defaults
      setFormData({
        name: '',
        description: '',
        department_id: '',
        start_date: new Date(),
        start_time: '09:00',
        end_date: new Date(),
        end_time: '10:00',
        recurrence: 'none',
        recurrence_end_date: undefined,
      });
    }
  }, [open, task, allTasks]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate recurrence end date
    if (formData.recurrence !== 'none' && !formData.recurrence_end_date) {
      toast.error('Please select a recurrence end date');
      return;
    }

    // Validate dates/times
    const startDateTime = new Date(formData.start_date);
    const [startHour, startMin] = formData.start_time.split(':').map(Number);
    startDateTime.setHours(startHour, startMin, 0, 0);

    const endDateTime = new Date(formData.end_date);
    const [endHour, endMin] = formData.end_time.split(':').map(Number);
    endDateTime.setHours(endHour, endMin, 0, 0);

    if (endDateTime <= startDateTime) {
      toast.error('End date/time must be after start date/time');
      return;
    }

    // Validate recurrence end date is after start date
    if (formData.recurrence !== 'none' && formData.recurrence_end_date) {
      if (formData.recurrence_end_date < formData.start_date) {
        toast.error('Recurrence end date must be after start date');
        return;
      }
    }

    onSubmit(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto bg-card">
        <DialogHeader>
          <DialogTitle>{task ? 'Edit Task' : 'Create New Task'}</DialogTitle>
          <DialogDescription>
            {task ? 'Update the task details below.' : 'Fill in the details to create a new task.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Task Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Task Name *</Label>
            <Input
              id="name"
              placeholder="Enter task name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          {/* Department */}
          <div className="space-y-2">
            <Label>Department *</Label>
            <Select
              value={formData.department_id}
              onValueChange={(value) => setFormData({ ...formData, department_id: value })}
              required
            >
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                {departments.map((dept) => (
                  <SelectItem key={dept.id} value={dept.id}>
                    {dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal text-sm overflow-hidden",
                      !formData.start_date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-1.5 h-4 w-4 flex-shrink-0" />
                    <span className="truncate">{formData.start_date ? format(formData.start_date, "MMM d, yyyy") : "Pick date"}</span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-popover" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.start_date}
                    onSelect={(date) => date && setFormData({ ...formData, start_date: date })}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>Start Time *</Label>
              <TimePicker
                value={formData.start_time}
                onChange={(time) => setFormData({ ...formData, start_time: time })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>End Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal text-sm overflow-hidden",
                      !formData.end_date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-1.5 h-4 w-4 flex-shrink-0" />
                    <span className="truncate">{formData.end_date ? format(formData.end_date, "MMM d, yyyy") : "Pick date"}</span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-popover" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.end_date}
                    onSelect={(date) => date && setFormData({ ...formData, end_date: date })}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>End Time *</Label>
              <TimePicker
                value={formData.end_time}
                onChange={(time) => setFormData({ ...formData, end_time: time })}
              />
            </div>
          </div>

          {/* Recurrence */}
          <div className="space-y-2">
            <Label>Recurrence</Label>
            <Select
              value={formData.recurrence}
              onValueChange={(value) => setFormData({
                ...formData,
                recurrence: value as RecurrenceType,
                recurrence_end_date: value === 'none' ? undefined : formData.recurrence_end_date
              })}
            >
              <SelectTrigger className="bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                <SelectItem value="none">No Recurrence</SelectItem>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Recurrence End Date - Only show when recurrence is selected */}
          {formData.recurrence !== 'none' && (
            <div className="space-y-2">
              <Label>Recurrence End Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal text-sm overflow-hidden",
                      !formData.recurrence_end_date && "text-muted-foreground border-warning"
                    )}
                  >
                    <CalendarIcon className="mr-1.5 h-4 w-4 flex-shrink-0" />
                    <span className="truncate">
                      {formData.recurrence_end_date
                        ? format(formData.recurrence_end_date, "MMM d, yyyy")
                        : "Select when recurrence ends"}
                    </span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-popover" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.recurrence_end_date}
                    onSelect={(date) => date && setFormData({ ...formData, recurrence_end_date: date })}
                    disabled={(date) => date < formData.start_date}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
              <p className="text-xs text-muted-foreground">
                Tasks will repeat {formData.recurrence} until this date
              </p>
            </div>
          )}

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Enter task description (optional)"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" variant="accent" className="flex-1">
              {task ? 'Update Task' : 'Create Task'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

