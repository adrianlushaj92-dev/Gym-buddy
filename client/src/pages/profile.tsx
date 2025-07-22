import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { User, Save, Building, Hash, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { insertUserProfileSchema, type InsertUserProfile, type UserProfile } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";
import { Navigation } from "@/components/Navigation";

export default function ProfilePage() {
  const { toast } = useToast();

  const { data: profile, isLoading } = useQuery<UserProfile>({
    queryKey: ['/api/profile']
  });

  const form = useForm<InsertUserProfile>({
    resolver: zodResolver(insertUserProfileSchema),
    defaultValues: {
      name: "",
      businessName: "",
      abn: "",
      tfn: "",
      financialYear: "2024-25"
    }
  });

  // Update form when profile data loads
  useEffect(() => {
    if (profile) {
      form.reset({
        name: profile.name,
        businessName: profile.businessName || "",
        abn: profile.abn || "",
        tfn: profile.tfn || "",
        financialYear: profile.financialYear
      });
    }
  }, [profile, form]);

  const saveProfileMutation = useMutation({
    mutationFn: async (profileData: InsertUserProfile) => {
      const method = profile ? 'PUT' : 'POST';
      const response = await fetch('/api/profile', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData)
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to save profile');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/profile'] });
      toast({
        title: "Profile Saved",
        description: "Your profile information has been updated successfully."
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Save Failed",
        description: error.message || "Something went wrong while saving your profile.",
        variant: "destructive",
      });
    }
  });

  const onSubmit = (data: InsertUserProfile) => {
    saveProfileMutation.mutate(data);
  };

  const financialYears = [
    "2024-25",
    "2023-24", 
    "2022-23",
    "2021-22"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <Navigation showBackButton={true} title="Profile" />
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            Profile & Settings
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Manage your business details and financial year settings
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="w-5 h-5 mr-2" />
              Business Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Loading profile...</div>
            ) : (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter your full name"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="businessName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business Name (Optional)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter your business name"
                            {...field}
                            value={field.value || ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="abn"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ABN (Optional)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Australian Business Number"
                            {...field}
                            value={field.value || ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="tfn"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>TFN (Optional)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Tax File Number"
                            {...field}
                            value={field.value || ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="financialYear"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Current Financial Year</FormLabel>
                        <FormControl>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select financial year" />
                            </SelectTrigger>
                            <SelectContent>
                              {financialYears.map((year) => (
                                <SelectItem key={year} value={year}>
                                  FY {year}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button 
                    type="submit" 
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    disabled={saveProfileMutation.isPending}
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {saveProfileMutation.isPending ? 'Saving...' : 'Save Profile'}
                  </Button>
                </form>
              </Form>
            )}
          </CardContent>
        </Card>

        {/* Information Card */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="w-5 h-5 mr-2" />
              About This Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose dark:prose-invert max-w-none">
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                This information helps organize your financial records and ensures proper reporting for tax purposes.
              </p>
              <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-2">
                <li>• <strong>Full Name:</strong> Used on all financial reports and exports</li>
                <li>• <strong>Business Name:</strong> If you operate a business, this will appear on reports</li>
                <li>• <strong>ABN:</strong> Australian Business Number for business tax reporting</li>
                <li>• <strong>TFN:</strong> Tax File Number for individual tax purposes</li>
                <li>• <strong>Financial Year:</strong> Determines the reporting period for your transactions</li>
              </ul>
              <p className="text-xs text-slate-500 mt-4">
                All information is stored securely and used only for generating your financial reports.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}