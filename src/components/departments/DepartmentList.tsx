import { useState } from "react";
import { Building2, Plus, Trash2, AlertCircle } from "lucide-react";
import { Department } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface DepartmentListProps {
  departments: Department[];
  taskCounts: Record<string, number>;
  onAdd: (name: string) => void;
  onDelete: (id: string) => void;
  isAdmin?: boolean;
}

export function DepartmentList({ departments, taskCounts, onAdd, onDelete, isAdmin = false }: DepartmentListProps) {
  const [newDeptName, setNewDeptName] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newDeptName.trim()) {
      onAdd(newDeptName.trim());
      setNewDeptName('');
    }
  };

  const handleDelete = () => {
    if (deleteTarget) {
      onDelete(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  const canDelete = (deptId: string) => !taskCounts[deptId] || taskCounts[deptId] === 0;

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      {/* Add Department */}
      {isAdmin && (
        <form onSubmit={handleAdd} className="flex gap-3">
          <Input
            placeholder="Enter department name"
            value={newDeptName}
            onChange={(e) => setNewDeptName(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" variant="accent" disabled={!newDeptName.trim()}>
            <Plus className="h-4 w-4 mr-2" />
            Add
          </Button>
        </form>
      )}

      {/* Department List */}
      <div className="space-y-3">
        {departments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
              <Building2 className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-medium text-foreground mb-1">No departments yet</h3>
            <p className="text-sm text-muted-foreground">
              Create your first department to organize tasks
            </p>
          </div>
        ) : (
          departments.map((dept) => {
            const count = taskCounts[dept.id] || 0;
            const deletable = canDelete(dept.id);
            
            return (
              <div
                key={dept.id}
                className="flex items-center justify-between p-4 bg-card rounded-xl border border-border shadow-card animate-slide-up"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-secondary-foreground" />
                  </div>
                  <div>
                    <h3 className="font-medium text-foreground">{dept.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      {count} task{count !== 1 ? 's' : ''} assigned
                    </p>
                  </div>
                </div>
                
                {isAdmin && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setDeleteTarget(dept)}
                    disabled={!deletable}
                    className={!deletable ? "opacity-50 cursor-not-allowed" : "text-destructive hover:text-destructive hover:bg-destructive/10"}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent className="bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Delete Department
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteTarget?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
