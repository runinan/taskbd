import { ListTodo, CheckCircle2, Clock, XCircle, TrendingUp } from "lucide-react";
import { StatsCard } from "./StatsCard";
import { DashboardStats, Task } from "@/types";
import { DepartmentChart } from "./DepartmentChart";

interface DashboardProps {
  stats: DashboardStats;
  tasks: Task[];
  departmentData: { name: string; count: number }[];
}

export function Dashboard({ stats, tasks, departmentData }: DashboardProps) {
  const recentTasks = tasks.slice(0, 5);

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Tasks"
          value={stats.total}
          icon={ListTodo}
          variant="default"
        />
        <StatsCard
          title="Completed"
          value={stats.completed}
          icon={CheckCircle2}
          variant="success"
          trend={{ value: 12, isPositive: true }}
        />
        <StatsCard
          title="Pending"
          value={stats.pending}
          icon={Clock}
          variant="warning"
        />
        <StatsCard
          title="Rejected"
          value={stats.rejected}
          icon={XCircle}
          variant="destructive"
        />
      </div>

      {/* Charts & Recent Activity */}
      <div className="grid md:grid-cols-2 gap-6">
        <DepartmentChart data={departmentData} />
        
        {/* Recent Tasks */}
        <div className="bg-card rounded-xl border border-border shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-foreground">Recent Tasks</h3>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="space-y-3">
            {recentTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No tasks yet. Create your first task!
              </p>
            ) : (
              recentTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 animate-slide-up"
                >
                  <div className={`w-2 h-2 rounded-full ${
                    task.status === 'completed' ? 'bg-success' :
                    task.status === 'rejected' ? 'bg-destructive' : 'bg-warning'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {task.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {task.department?.name || 'No department'}
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full capitalize ${
                    task.status === 'completed' ? 'status-completed' :
                    task.status === 'rejected' ? 'status-rejected' : 'status-pending'
                  }`}>
                    {task.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
