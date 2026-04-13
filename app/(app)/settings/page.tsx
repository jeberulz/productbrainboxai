"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/shared/user-avatar";
import { BillingSection } from "@/components/settings/billing-section";

interface PreferenceFormData {
  inviteEmails: boolean;
  activityEmails: boolean;
  weeklyDigestEmails: boolean;
  mentionEmails: boolean;
  commentEmails: boolean;
}

export default function SettingsPage() {
  const currentUser = useQuery(api.users.getCurrentUser);
  const preferences = useQuery(api.emailPreferences.get, {});
  const updatePreferences = useMutation(api.emailPreferences.update);
  const searchParams = useSearchParams();
  const router = useRouter();

  // Toast + scroll to billing on return from Polar checkout
  useEffect(() => {
    if (searchParams.get("checkout") === "success") {
      toast.success("Welcome to Pro! Your plan is being activated.");
      // Clean the URL and jump to the billing card
      router.replace("/settings#billing");
      requestAnimationFrame(() => {
        document
          .getElementById("billing")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [searchParams, router]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<PreferenceFormData>({
    inviteEmails: true,
    activityEmails: true,
    weeklyDigestEmails: true,
    mentionEmails: true,
    commentEmails: true,
  });

  useEffect(() => {
    if (preferences) {
      setFormData({
        inviteEmails: preferences.inviteEmails,
        activityEmails: preferences.activityEmails,
        weeklyDigestEmails: preferences.weeklyDigestEmails ?? true,
        mentionEmails: preferences.mentionEmails ?? true,
        commentEmails: preferences.commentEmails ?? true,
      });
    }
  }, [preferences]);

  async function handleSave() {
    setIsSubmitting(true);
    try {
      await updatePreferences({
        ...formData,
      });
      toast.success("Preferences saved");
    } catch {
      toast.error("Failed to save preferences");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!currentUser || !preferences) {
    return (
      <div className="mx-auto max-w-2xl">
        <Skeleton className="h-8 w-48 mb-2" />
        <Skeleton className="h-4 w-96 mb-8" />
        <Skeleton className="h-48 w-full mb-6" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  const toggles: {
    id: keyof PreferenceFormData;
    label: string;
    description: string;
  }[] = [
    {
      id: "inviteEmails",
      label: "Project invitations",
      description: "When someone invites you to collaborate on a project",
    },
    {
      id: "mentionEmails",
      label: "Mentions",
      description: "When someone @mentions you in a comment",
    },
    {
      id: "commentEmails",
      label: "Comments",
      description:
        "When someone comments on tasks or deliverables in your projects",
    },
    {
      id: "activityEmails",
      label: "Activity updates",
      description:
        "When tasks are completed, statuses change, or deliverables are updated",
    },
    {
      id: "weeklyDigestEmails",
      label: "Weekly digest",
      description: "A summary of all project activity sent every Monday",
    },
  ];

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold mb-1">Settings</h1>
      <p className="text-sm text-muted-foreground mb-8">
        Manage your account preferences and email notifications.
      </p>

      {/* Profile */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Your account information</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <UserAvatar
              name={currentUser.name}
              imageUrl={currentUser.pictureUrl}
              size="lg"
            />
            <div className="space-y-1">
              <p className="text-sm font-medium">
                {currentUser.name || "No name set"}
              </p>
              <p className="text-sm text-muted-foreground">
                {currentUser.email || "No email"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Billing */}
      <div className="mb-6">
        <BillingSection />
      </div>

      {/* Email Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>Email notifications</CardTitle>
          <CardDescription>
            Choose which emails you'd like to receive. These are your global
            defaults — you can override them per-project in project settings.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-1">
          {toggles.map((toggle, i) => (
            <div key={toggle.id}>
              {i > 0 && <Separator className="my-4" />}
              <div className="flex items-center justify-between py-1">
                <div className="space-y-0.5 pr-4">
                  <Label
                    htmlFor={toggle.id}
                    className="text-sm font-medium cursor-pointer"
                  >
                    {toggle.label}
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    {toggle.description}
                  </p>
                </div>
                <Switch
                  id={toggle.id}
                  checked={formData[toggle.id]}
                  onCheckedChange={(checked) =>
                    setFormData((prev) => ({ ...prev, [toggle.id]: checked }))
                  }
                />
              </div>
            </div>
          ))}

          <div className="pt-6">
            <Button onClick={handleSave} disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save preferences"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
