import { useState } from "react";
import { Bell, Shield, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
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

interface SettingsPanelProps {
  userEmail?: string;
  userRole?: 'admin' | 'viewer';
  onLogout?: () => void;
}

export function SettingsPanel({ userEmail = 'user@example.com', userRole = 'admin', onLogout }: SettingsPanelProps) {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    setShowLogoutConfirm(false);
    onLogout?.();
  };

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      {/* Profile Section */}
      <div className="bg-card rounded-xl border border-border shadow-card p-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-xl font-semibold">
            {userEmail.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-foreground">{userEmail}</h3>
            <div className="flex items-center gap-2 mt-1">
              <Shield className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground capitalize">{userRole} Access</span>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </h3>
        </div>
        <div className="divide-y divide-border">
          <div className="flex items-center justify-between p-4">
            <div>
              <p className="text-sm font-medium text-foreground">Email Reminders</p>
              <p className="text-xs text-muted-foreground">Get notified 15 min before tasks</p>
            </div>
            <Switch defaultChecked />
          </div>
        </div>
      </div>

      {/* Sign Out */}
      <Button variant="destructive" className="w-full" onClick={() => setShowLogoutConfirm(true)}>
        <LogOut className="h-4 w-4 mr-2" />
        Sign Out
      </Button>

      {/* Logout Confirmation Dialog */}
      <AlertDialog open={showLogoutConfirm} onOpenChange={setShowLogoutConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign Out</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to sign out of your account?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleLogout} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Sign Out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Version */}
      <p className="text-center text-xs text-muted-foreground">
        Task Comfort v1.0.0
      </p>
    </div>
  );
}
