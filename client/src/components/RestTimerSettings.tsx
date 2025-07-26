import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Clock, Settings } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { UserSettings } from "@shared/schema";

const REST_DURATIONS = [
  { value: 30, label: "30 seconds" },
  { value: 60, label: "1 minute" },
  { value: 90, label: "1.5 minutes" },
  { value: 120, label: "2 minutes" },
  { value: 150, label: "2.5 minutes" },
  { value: 180, label: "3 minutes" },
  { value: 240, label: "4 minutes" },
  { value: 300, label: "5 minutes" }
];

export function RestTimerSettings() {
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const { data: settings } = useQuery<UserSettings>({
    queryKey: ['/api/user-settings']
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (updates: Partial<UserSettings>) => {
      const response = await fetch('/api/user-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates)
      });
      if (!response.ok) {
        throw new Error('Failed to update settings');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user-settings'] });
      toast({
        title: "Settings Updated",
        description: "Rest timer settings have been saved."
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update rest timer settings.",
        variant: "destructive"
      });
    }
  });

  const handleRestDurationChange = (value: string) => {
    updateSettingsMutation.mutate({
      restDuration: parseInt(value)
    });
  };

  const handleAutoStartChange = (checked: boolean) => {
    updateSettingsMutation.mutate({
      autoStartRest: checked
    });
  };

  if (!settings) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="flex items-center space-x-2">
          <Clock className="w-4 h-4" />
          <span>Rest Settings</span>
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Settings className="w-5 h-5" />
            <span>Rest Timer Settings</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Rest Duration Setting */}
          <div className="space-y-2">
            <Label htmlFor="rest-duration">Default Rest Duration</Label>
            <Select
              value={settings.restDuration.toString()}
              onValueChange={handleRestDurationChange}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REST_DURATIONS.map((duration) => (
                  <SelectItem key={duration.value} value={duration.value.toString()}>
                    {duration.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Auto-start Rest Setting */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="auto-start">Auto-start Rest Timer</Label>
              <p className="text-sm text-muted-foreground">
                Automatically start rest timer after completing a set
              </p>
            </div>
            <Switch
              id="auto-start"
              checked={settings.autoStartRest}
              onCheckedChange={handleAutoStartChange}
            />
          </div>

          {/* Current Settings Display */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Current Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Rest Duration:</span>
                <span className="font-medium">
                  {REST_DURATIONS.find(d => d.value === settings.restDuration)?.label || `${settings.restDuration}s`}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Auto-start:</span>
                <span className="font-medium">
                  {settings.autoStartRest ? "Enabled" : "Disabled"}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}