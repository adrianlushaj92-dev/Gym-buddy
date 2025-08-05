import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { User, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BottomNavigation } from "@/components/BottomNavigation";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface UserProfile {
  id: number;
  name: string;
  weight: number;
  createdAt: string;
  updatedAt: string;
}

export default function ProfilePage() {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    weight: 0
  });

  // Fetch user profile
  const { data: profile, isLoading } = useQuery<UserProfile>({
    queryKey: ['/api/profile'],
    retry: false // Don't retry if profile doesn't exist yet
  });

  // Create or update profile mutation
  const saveProfileMutation = useMutation({
    mutationFn: async (profileData: { name: string; weight: number }) => {
      const method = profile ? 'PUT' : 'POST';
      const response = await apiRequest(method, '/api/profile', profileData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/profile'] });
      setIsEditing(false);
      toast({
        title: "Profile Saved",
        description: "Your profile information has been updated successfully."
      });
    },
    onError: () => {
      toast({
        title: "Save Failed",
        description: "Something went wrong while saving your profile."
      });
    }
  });

  // Initialize form data when profile loads or when starting to edit
  const handleStartEditing = () => {
    setFormData({
      name: profile?.name || "",
      weight: profile?.weight || 0
    });
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!formData.name.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter your name."
      });
      return;
    }

    if (formData.weight <= 0) {
      toast({
        title: "Valid Weight Required",
        description: "Please enter a valid weight."
      });
      return;
    }

    saveProfileMutation.mutate(formData);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({ name: "", weight: 0 });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading profile...</div>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background gym-buddy-bg">
      <div className="container mx-auto px-4 py-6 pb-20">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <User className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-foreground">Profile</h1>
            <p className="text-muted-foreground">Manage your personal information</p>
          </div>
        </div>

        {/* Profile Card */}
        <div className="bg-card rounded-xl p-6 border border-border shadow-sm">
          {!profile && !isEditing ? (
            // No profile exists yet
            <div className="text-center py-8">
              <User className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-card-foreground mb-2">No Profile Yet</h3>
              <p className="text-muted-foreground mb-6">Create your profile to get started</p>
              <Button
                onClick={handleStartEditing}
                className="bg-primary hover:bg-primary/90"
              >
                Create Profile
              </Button>
            </div>
          ) : isEditing ? (
            // Editing form
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-card-foreground">
                {profile ? "Edit Profile" : "Create Profile"}
              </h3>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name" className="text-sm font-medium text-card-foreground">
                    Name
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter your name"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="weight" className="text-sm font-medium text-card-foreground">
                    Weight (kg)
                  </Label>
                  <Input
                    id="weight"
                    type="number"
                    value={formData.weight || ""}
                    onChange={(e) => setFormData(prev => ({ ...prev, weight: parseFloat(e.target.value) || 0 }))}
                    placeholder="Enter your weight"
                    min="0"
                    step="0.1"
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleSave}
                  disabled={saveProfileMutation.isPending}
                  className="bg-primary hover:bg-primary/90"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {saveProfileMutation.isPending ? "Saving..." : "Save Profile"}
                </Button>
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  disabled={saveProfileMutation.isPending}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            // Display profile
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-card-foreground">Your Profile</h3>
                <Button
                  onClick={handleStartEditing}
                  variant="outline"
                  size="sm"
                >
                  Edit
                </Button>
              </div>

              <div className="grid gap-4">
                <div className="bg-muted/50 rounded-lg p-4">
                  <Label className="text-sm font-medium text-muted-foreground">Name</Label>
                  <p className="text-lg font-medium text-card-foreground mt-1">{profile.name}</p>
                </div>

                <div className="bg-muted/50 rounded-lg p-4">
                  <Label className="text-sm font-medium text-muted-foreground">Weight</Label>
                  <p className="text-lg font-medium text-card-foreground mt-1">{profile.weight} kg</p>
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <p className="text-sm text-muted-foreground">
                  Profile created: {new Date(profile.createdAt).toLocaleDateString()}
                </p>
                {profile.updatedAt !== profile.createdAt && (
                  <p className="text-sm text-muted-foreground">
                    Last updated: {new Date(profile.updatedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}