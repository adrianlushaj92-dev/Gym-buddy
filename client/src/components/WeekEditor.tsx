import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Edit2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { UserSettings } from "@shared/schema";

export function WeekEditor() {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState("");
  const { toast } = useToast();

  // Fetch user settings
  const { data: settings } = useQuery<UserSettings>({
    queryKey: ['/api/user-settings']
  });

  // Update user settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: async (currentWeek: number) => {
      const response = await apiRequest('PUT', '/api/user-settings', { currentWeek });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user-settings'] });
      setIsEditing(false);
      toast({
        title: "Week Updated",
        description: `Now tracking Week ${editValue}`
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update week number"
      });
    }
  });

  const handleStartEdit = () => {
    setEditValue(settings?.currentWeek?.toString() || "1");
    setIsEditing(true);
  };

  const handleSave = () => {
    const weekNumber = parseInt(editValue);
    if (isNaN(weekNumber) || weekNumber < 1 || weekNumber > 52) {
      toast({
        title: "Invalid Week",
        description: "Please enter a week number between 1 and 52"
      });
      return;
    }
    updateSettingsMutation.mutate(weekNumber);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  const currentWeek = settings?.currentWeek || 1;

  if (isEditing) {
    return (
      <div className="flex items-center space-x-2">
        <span className="text-muted-foreground text-sm">Week</span>
        <Input
          type="number"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-16 h-8 text-sm text-center"
          min="1"
          max="52"
          autoFocus
          disabled={updateSettingsMutation.isPending}
        />
        <Button
          variant="ghost"
          size="sm"
          className="w-6 h-6 p-0"
          onClick={handleSave}
          disabled={updateSettingsMutation.isPending}
        >
          <Check className="w-3 h-3" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="w-6 h-6 p-0"
          onClick={handleCancel}
          disabled={updateSettingsMutation.isPending}
        >
          <X className="w-3 h-3" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-2 cursor-pointer" onClick={handleStartEdit}>
      <span className="text-muted-foreground text-sm">Week {currentWeek}</span>
      <Edit2 className="w-3 h-3 text-muted-foreground hover:text-foreground transition-colors" />
    </div>
  );
}