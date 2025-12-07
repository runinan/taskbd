import { useState } from "react";
import { MobileNav } from "@/components/layout/MobileNav";
import { DesktopSidebar } from "@/components/layout/DesktopSidebar";
import { Header } from "@/components/layout/Header";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { TaskList } from "@/components/tasks/TaskList";
import { TaskFormDialog, TaskFormData } from "@/components/tasks/TaskFormDialog";
import { DepartmentList } from "@/components/departments/DepartmentList";
import { SettingsPanel } from "@/components/settings/SettingsPanel";
import { Task, DashboardStats } from "@/types";
import { useAuth } from "@/hooks/useAuth";
import { useDepartments } from "@/hooks/useDepartments";
import { useTasks } from "@/hooks/useTasks";
import { Loader2 } from "lucide-react";

export default function Index() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const { user, userRole, signOut } = useAuth();
  const { departments, loading: deptLoading, addDepartment, deleteDepartment } = useDepartments();
  const { tasks, loading: taskLoading, createTask, updateTask, updateTaskStatus, deleteTask } = useTasks(departments);

  const isAdmin = userRole === 'admin';

  const stats: DashboardStats = {
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'completed').length,
    pending: tasks.filter(t => t.status === 'pending').length,
    rejected: tasks.filter(t => t.status === 'rejected').length,
  };

  const taskCounts = departments.reduce((acc, dept) => {
    acc[dept.id] = tasks.filter(t => t.department_id === dept.id).length;
    return acc;
  }, {} as Record<string, number>);

  const departmentData = departments.map(dept => ({
    name: dept.name,
    count: taskCounts[dept.id] || 0,
  })).filter(d => d.count > 0);

  const handleAddDepartment = (name: string) => {
    addDepartment(name);
  };

  const handleDeleteDepartment = (id: string) => {
    deleteDepartment(id, taskCounts[id] || 0);
  };

  const handleTaskStatusChange = (taskId: string, status: 'completed' | 'rejected' | 'pending') => {
    updateTaskStatus(taskId, status);
  };

  const handleDeleteTask = (taskId: string) => {
    deleteTask(taskId);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsTaskDialogOpen(true);
  };

  const handleTaskSubmit = async (data: TaskFormData) => {
    if (editingTask) {
      const success = await updateTask(editingTask.id, data);
      if (success) {
        setEditingTask(null);
        setIsTaskDialogOpen(false);
      }
    } else {
      const success = await createTask(data);
      if (success) {
        setIsTaskDialogOpen(false);
      }
    }
  };

  const handleLogout = () => {
    signOut();
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Dashboard';
      case 'tasks': return 'Tasks';
      case 'departments': return 'Departments';
      case 'settings': return 'Settings';
      default: return 'Task Comfort';
    }
  };

  if (deptLoading || taskLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <DesktopSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        userRole={userRole || 'viewer'}
        onLogout={handleLogout}
      />

      <main className="flex-1 flex flex-col min-w-0">
        <Header title={getPageTitle()} userRole={userRole || 'viewer'} />

        <div className="flex-1 p-4 md:p-6 overflow-auto">
          {activeTab === 'dashboard' && (
            <Dashboard stats={stats} tasks={tasks} departmentData={departmentData} />
          )}

          {activeTab === 'tasks' && (
            <TaskList
              tasks={tasks}
              isAdmin={isAdmin}
              onStatusChange={handleTaskStatusChange}
              onEdit={handleEditTask}
              onDelete={handleDeleteTask}
              onAddTask={() => {
                setEditingTask(null);
                setIsTaskDialogOpen(true);
              }}
            />
          )}

          {activeTab === 'departments' && (
            <DepartmentList
              departments={departments}
              taskCounts={taskCounts}
              onAdd={handleAddDepartment}
              onDelete={handleDeleteDepartment}
              isAdmin={isAdmin}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPanel
              userEmail={user?.email || ''}
              userRole={userRole || 'viewer'}
              onLogout={handleLogout}
            />
          )}
        </div>
      </main>

      <MobileNav activeTab={activeTab} onTabChange={setActiveTab} />

      <TaskFormDialog
        key={editingTask ? editingTask.id : 'new-task'}
        open={isTaskDialogOpen}
        onOpenChange={(open) => {
          setIsTaskDialogOpen(open);
          if (!open) setEditingTask(null);
        }}
        departments={departments}
        task={editingTask}
        allTasks={tasks}
        onSubmit={handleTaskSubmit}
      />
    </div>
  );
}
