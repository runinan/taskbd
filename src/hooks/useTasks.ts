import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Task, TaskStatus, RecurrenceType, Department } from '@/types';
import { toast } from 'sonner';
import { useAuth } from './useAuth';
import { addDays, addWeeks, addMonths } from 'date-fns';

interface TaskFormData {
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

export function useTasks(departments: Department[]) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const { userRole, user } = useAuth();

  const fetchTasks = async () => {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('start_time', { ascending: true });

    if (error) {
      console.error('Error fetching tasks:', error);
    } else {
      const tasksWithDept = (data || []).map(task => ({
        ...task,
        status: task.status as TaskStatus,
        recurrence: task.recurrence as RecurrenceType,
        department: departments.find(d => d.id === task.department_id),
      }));
      setTasks(tasksWithDept);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (departments.length >= 0) {
      fetchTasks();
    }
  }, [departments]);

  useEffect(() => {
    const channel = supabase
      .channel('tasks-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tasks' },
        () => fetchTasks()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [departments]);

  const createTask = async (data: TaskFormData) => {
    if (userRole !== 'admin') {
      toast.error('Only admins can create tasks');
      return false;
    }

    const startDateTime = new Date(data.start_date);
    const [startHour, startMin] = data.start_time.split(':').map(Number);
    startDateTime.setHours(startHour, startMin, 0, 0);

    const endDateTime = new Date(data.end_date);
    const [endHour, endMin] = data.end_time.split(':').map(Number);
    endDateTime.setHours(endHour, endMin, 0, 0);

    // Validate end time is after start time
    if (endDateTime <= startDateTime) {
      toast.error('End date/time must be after start date/time');
      return false;
    }

    // Calculate task duration in minutes (for individual task time span)
    const durationMs = endDateTime.getTime() - startDateTime.getTime();

    const tasksToInsert: Array<{
      name: string;
      description: string;
      department_id: string;
      start_time: string;
      end_time: string;
      status: 'pending' | 'completed' | 'rejected';
      recurrence: 'none' | 'daily' | 'weekly' | 'monthly';
      created_by: string | null;
    }> = [];

    if (data.recurrence === 'none') {
      tasksToInsert.push({
        name: data.name,
        description: data.description,
        department_id: data.department_id,
        start_time: startDateTime.toISOString(),
        end_time: endDateTime.toISOString(),
        status: 'pending',
        recurrence: data.recurrence,
        created_by: user?.id || null,
      });
    } else {
      // Use recurrence_end_date for the range
      const rangeEnd = data.recurrence_end_date ? new Date(data.recurrence_end_date) : new Date(data.end_date);
      rangeEnd.setHours(23, 59, 59);

      let currentStart = new Date(startDateTime);

      while (currentStart <= rangeEnd) {
        // Calculate end time based on duration from original task
        const currentEnd = new Date(currentStart.getTime() + durationMs);

        tasksToInsert.push({
          name: data.name,
          description: data.description,
          department_id: data.department_id,
          start_time: new Date(currentStart).toISOString(),
          end_time: new Date(currentEnd).toISOString(),
          status: 'pending',
          recurrence: data.recurrence,
          created_by: user?.id || null,
        });

        switch (data.recurrence) {
          case 'daily':
            currentStart = addDays(currentStart, 1);
            break;
          case 'weekly':
            currentStart = addWeeks(currentStart, 1);
            break;
          case 'monthly':
            currentStart = addMonths(currentStart, 1);
            break;
        }
      }
    }

    const { error } = await supabase.from('tasks').insert(tasksToInsert);

    if (error) {
      toast.error('Failed to create task(s)');
      return false;
    }

    toast.success(`${tasksToInsert.length} task${tasksToInsert.length > 1 ? 's' : ''} created`);
    return true;
  };

  const updateTask = async (taskId: string, data: TaskFormData) => {
    if (userRole !== 'admin') {
      toast.error('Only admins can edit tasks');
      return false;
    }

    const startDateTime = new Date(data.start_date);
    const [startHour, startMin] = data.start_time.split(':').map(Number);
    startDateTime.setHours(startHour, startMin, 0, 0);

    const endDateTime = new Date(data.end_date);
    const [endHour, endMin] = data.end_time.split(':').map(Number);
    endDateTime.setHours(endHour, endMin, 0, 0);

    if (endDateTime <= startDateTime) {
      toast.error('End date/time must be after start date/time');
      return false;
    }

    // Get the original task to check if it was recurring
    const originalTask = tasks.find(t => t.id === taskId);

    // If this is a recurring task, delete all related recurring tasks and recreate
    if (data.recurrence !== 'none' && data.recurrence_end_date) {
      // Delete all tasks with same name, department, and recurrence type
      if (originalTask) {
        const { error: deleteError } = await supabase
          .from('tasks')
          .delete()
          .eq('name', originalTask.name)
          .eq('department_id', originalTask.department_id)
          .eq('recurrence', originalTask.recurrence);

        if (deleteError) {
          toast.error('Failed to update recurring tasks');
          return false;
        }
      }

      // Create new recurring tasks
      const durationMs = endDateTime.getTime() - startDateTime.getTime();
      const rangeEnd = new Date(data.recurrence_end_date);
      rangeEnd.setHours(23, 59, 59);

      const tasksToInsert: Array<{
        name: string;
        description: string;
        department_id: string;
        start_time: string;
        end_time: string;
        status: 'pending' | 'completed' | 'rejected';
        recurrence: 'none' | 'daily' | 'weekly' | 'monthly';
        created_by: string | null;
      }> = [];

      let currentStart = new Date(startDateTime);

      while (currentStart <= rangeEnd) {
        const currentEnd = new Date(currentStart.getTime() + durationMs);

        tasksToInsert.push({
          name: data.name,
          description: data.description,
          department_id: data.department_id,
          start_time: new Date(currentStart).toISOString(),
          end_time: new Date(currentEnd).toISOString(),
          status: 'pending',
          recurrence: data.recurrence,
          created_by: user?.id || null,
        });

        switch (data.recurrence) {
          case 'daily':
            currentStart = addDays(currentStart, 1);
            break;
          case 'weekly':
            currentStart = addWeeks(currentStart, 1);
            break;
          case 'monthly':
            currentStart = addMonths(currentStart, 1);
            break;
        }
      }

      const { error } = await supabase.from('tasks').insert(tasksToInsert);

      if (error) {
        toast.error('Failed to update recurring tasks');
        return false;
      }

      toast.success(`${tasksToInsert.length} recurring task${tasksToInsert.length > 1 ? 's' : ''} updated`);
      return true;
    } else if (originalTask && originalTask.recurrence !== 'none' && data.recurrence === 'none') {
      // Switching from Recurring to Non-Recurring
      // User wants to keep past tasks but delete future recurrences
      const { error: deleteError } = await supabase
        .from('tasks')
        .delete()
        .eq('name', originalTask.name)
        .eq('department_id', originalTask.department_id)
        .eq('recurrence', originalTask.recurrence)
        .gt('start_time', startDateTime.toISOString()) // Delete tasks starting AFTER this one
        .neq('id', taskId); // Don't delete the task being edited

      if (deleteError) {
        toast.error('Failed to cleanup future recurring tasks');
        return false;
      }
    }

    // Non-recurring task: just update the single task
    const { error } = await supabase
      .from('tasks')
      .update({
        name: data.name,
        description: data.description,
        department_id: data.department_id,
        start_time: startDateTime.toISOString(),
        end_time: endDateTime.toISOString(),
        recurrence: data.recurrence,
      })
      .eq('id', taskId);

    if (error) {
      toast.error('Failed to update task');
      return false;
    }

    toast.success('Task updated');
    return true;
  };

  const updateTaskStatus = async (taskId: string, status: TaskStatus) => {
    if (userRole !== 'admin') {
      toast.error('Only admins can change task status');
      return false;
    }

    const { error } = await supabase
      .from('tasks')
      .update({ status })
      .eq('id', taskId);

    if (error) {
      toast.error('Failed to update task status');
      return false;
    }

    toast.success(`Task marked as ${status}`);
    return true;
  };

  const deleteTask = async (taskId: string) => {
    if (userRole !== 'admin') {
      toast.error('Only admins can delete tasks');
      return false;
    }

    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId);

    if (error) {
      toast.error('Failed to delete task');
      return false;
    }

    toast.success('Task deleted');
    return true;
  };

  return {
    tasks,
    loading,
    createTask,
    updateTask,
    updateTaskStatus,
    deleteTask,
    refetch: fetchTasks,
  };
}
