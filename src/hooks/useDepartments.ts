import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Department } from '@/types';
import { toast } from 'sonner';
import { useAuth } from './useAuth';

export function useDepartments() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const { userRole } = useAuth();

  const fetchDepartments = async () => {
    const { data, error } = await supabase
      .from('departments')
      .select('*')
      .order('name');

    if (error) {
      console.error('Error fetching departments:', error);
    } else {
      setDepartments(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDepartments();

    const channel = supabase
      .channel('departments-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'departments' },
        () => fetchDepartments()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const addDepartment = async (name: string) => {
    if (userRole !== 'admin') {
      toast.error('Only admins can add departments');
      return false;
    }

    const exists = departments.some(d => d.name.toLowerCase() === name.toLowerCase());
    if (exists) {
      toast.error('Department already exists');
      return false;
    }

    const { error } = await supabase
      .from('departments')
      .insert({ name });

    if (error) {
      toast.error('Failed to create department');
      return false;
    }

    toast.success(`Department "${name}" created`);
    return true;
  };

  const deleteDepartment = async (id: string, taskCount: number) => {
    if (userRole !== 'admin') {
      toast.error('Only admins can delete departments');
      return false;
    }

    if (taskCount > 0) {
      toast.error('Cannot delete department with assigned tasks');
      return false;
    }

    const { error } = await supabase
      .from('departments')
      .delete()
      .eq('id', id);

    if (error) {
      toast.error('Failed to delete department');
      return false;
    }

    toast.success('Department deleted');
    return true;
  };

  return { departments, loading, addDepartment, deleteDepartment, refetch: fetchDepartments };
}
