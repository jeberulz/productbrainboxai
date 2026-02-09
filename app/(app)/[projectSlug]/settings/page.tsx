"use client";

import { useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Settings01Icon,
  UserGroupIcon,
  Delete01Icon,
  Alert02Icon,
  Mail01Icon,
  ArtificialIntelligence01Icon,
} from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useProject } from "@/hooks/use-project";
import { useCurrentUser } from "@/hooks/use-current-user";
import { usePermissions } from "@/hooks/use-permissions";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function SettingsPage() {
  const params = useParams();
  const router = useRouter();
  const projectSlug = params.projectSlug as string;

  const { project, members, isLoading } = useProject(projectSlug);
  const { user } = useCurrentUser();
  const permissions = usePermissions({
    project,
    members,
    currentUserId: user?.id,
  });

  const updateProject = useMutation(api.projects.update);
  const removeProject = useMutation(api.projects.remove);
  const updateEmailPrefs = useMutation(api.emailPreferences.update);

  const emailPrefs = useQuery(
    api.emailPreferences.get,
    project ? { projectId: project._id } : "skip"
  );

  const subscription = useQuery(api.subscriptions.getForCurrentUser);

  const [projectName, setProjectName] = useState<string | null>(null);
  const [projectDescription, setProjectDescription] = useState<string | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  // Derive display values (use local state if edited, else from project)
  const displayName = projectName ?? project?.name ?? "";
  const displayDescription = projectDescription ?? project?.description ?? "";

  const handleSaveName = useCallback(async () => {
    if (!project || projectName === null || projectName === project.name) return;
    if (!projectName.trim()) {
      setProjectName(project.name);
      toast.error("Project name cannot be empty");
      return;
    }
    try {
      await updateProject({ id: project._id, name: projectName.trim() });
      toast.success("Project name updated");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update name";
      toast.error("Update failed", { description: message });
      setProjectName(project.name);
    }
  }, [project, projectName, updateProject]);

  const handleSaveDescription = useCallback(async () => {
    if (
      !project ||
      projectDescription === null ||
      projectDescription === project.description
    )
      return;
    try {
      await updateProject({
        id: project._id,
        description: projectDescription.trim(),
      });
      toast.success("Project description updated");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update description";
      toast.error("Update failed", { description: message });
      setProjectDescription(project.description);
    }
  }, [project, projectDescription, updateProject]);

  async function handleDeleteProject() {
    if (!project) return;
    setIsDeleting(true);
    try {
      await removeProject({ id: project._id });
      toast.success("Project deleted");
      router.push("/projects");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to delete project";
      toast.error("Delete failed", { description: message });
    } finally {
      setIsDeleting(false);
    }
  }

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-8">
        <div className="space-y-1">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-48 w-full rounded-lg" />
        <Skeleton className="h-24 w-full rounded-lg" />
        <Skeleton className="h-32 w-full rounded-lg" />
      </div>
    );
  }

  // Project not found
  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <h1 className="text-lg font-semibold text-foreground">
          Project not found
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The project you are looking for does not exist.
        </p>
      </div>
    );
  }

  // No permission
  if (!permissions.isOwner) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-destructive/10">
          <HugeiconsIcon
            icon={Alert02Icon}
            strokeWidth={1.5}
            className="size-6 text-destructive"
          />
        </div>
        <h1 className="text-lg font-semibold text-foreground">
          Access Denied
        </h1>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          You don&apos;t have permission to view this page. Only the project
          owner can access settings.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      {/* Page Header */}
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <HugeiconsIcon
            icon={Settings01Icon}
            strokeWidth={2}
            className="size-5 text-muted-foreground"
          />
          <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Manage your project configuration and team.
        </p>
      </div>

      {/* General Settings */}
      <Card>
        <CardHeader>
          <CardTitle>General</CardTitle>
          <CardDescription>
            Update your project name and description. Changes save automatically
            when you leave the field.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="project-name">Project Name</Label>
            <Input
              id="project-name"
              value={displayName}
              onChange={(e) => setProjectName(e.target.value)}
              onBlur={handleSaveName}
              placeholder="My Project"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="project-description">Description</Label>
            <Textarea
              id="project-description"
              value={displayDescription}
              onChange={(e) => setProjectDescription(e.target.value)}
              onBlur={handleSaveDescription}
              placeholder="A brief description of your project"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Members Section */}
      <Card>
        <CardHeader>
          <CardTitle>Members</CardTitle>
          <CardDescription>
            Manage who has access to this project and their roles.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <HugeiconsIcon
                icon={UserGroupIcon}
                strokeWidth={2}
                className="size-4"
              />
              <span>
                {members?.length ?? 0} member
                {(members?.length ?? 0) !== 1 ? "s" : ""}
              </span>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/${projectSlug}/settings/members`}>
                Manage Members
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Email Notifications */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <HugeiconsIcon
              icon={Mail01Icon}
              strokeWidth={2}
              className="size-4 text-muted-foreground"
            />
            <CardTitle>Email Notifications</CardTitle>
          </div>
          <CardDescription>
            Choose which email notifications you receive for this project.
            These override your{" "}
            <Link
              href="/settings"
              className="text-primary hover:underline"
            >
              global preferences
            </Link>
            .
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-foreground">
                Invite emails
              </p>
              <p className="text-xs text-muted-foreground">
                Receive emails when you&apos;re invited to new projects.
              </p>
            </div>
            <Switch
              checked={emailPrefs?.inviteEmails ?? true}
              onCheckedChange={async (checked) => {
                if (!project) return;
                try {
                  await updateEmailPrefs({
                    projectId: project._id,
                    inviteEmails: checked,
                    activityEmails: emailPrefs?.activityEmails ?? true,
                  });
                } catch {
                  toast.error("Failed to update preference");
                }
              }}
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-foreground">
                Activity updates
              </p>
              <p className="text-xs text-muted-foreground">
                Receive email updates when there is new activity in this project.
              </p>
            </div>
            <Switch
              checked={emailPrefs?.activityEmails ?? true}
              onCheckedChange={async (checked) => {
                if (!project) return;
                try {
                  await updateEmailPrefs({
                    projectId: project._id,
                    inviteEmails: emailPrefs?.inviteEmails ?? true,
                    activityEmails: checked,
                  });
                } catch {
                  toast.error("Failed to update preference");
                }
              }}
            />
          </div>
        </CardContent>
      </Card>

      {/* AI Generation & Usage */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <HugeiconsIcon
              icon={ArtificialIntelligence01Icon}
              strokeWidth={2}
              className="size-4 text-muted-foreground"
            />
            <CardTitle>AI Generation</CardTitle>
          </div>
          <CardDescription>
            Your plan and usage for this billing period.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Plan */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Current Plan</p>
              <p className="text-xs capitalize text-muted-foreground">
                {subscription?.plan ?? "Free"}
              </p>
            </div>
            <span className="rounded-full border px-2 py-0.5 text-xs font-medium capitalize text-muted-foreground">
              {subscription?.plan ?? "Free"}
            </span>
          </div>

          {/* Usage bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Generations used</span>
              <span>
                {subscription?.generationsUsed ?? 0} /{" "}
                {subscription?.generationsLimit ?? 2}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{
                  width: (() => {
                    const used = subscription?.generationsUsed ?? 0;
                    const rawLimit = subscription?.generationsLimit ?? 2;
                    const safeLimit = rawLimit <= 0 ? 1 : rawLimit;
                    return `${Math.min(100, (used / safeLimit) * 100)}%`;
                  })(),
                }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {Math.max(
                0,
                (subscription?.generationsLimit ?? 2) -
                  (subscription?.generationsUsed ?? 0)
              )}{" "}
              remaining this month
            </p>
          </div>

          {/* Quality tier for this project */}
          {(project.qualityTier || project.aiModel) && (
            <div className="flex items-center justify-between border-t pt-3">
              <p className="text-sm text-muted-foreground">
                Quality tier used
              </p>
              <span className="text-sm font-medium capitalize">
                {project.qualityTier ??
                  (project.aiModel === "claude-haiku" ||
                  project.aiModel === "gpt-4o-mini"
                    ? "Standard"
                    : "Premium")}
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="ring-destructive/30">
        <CardHeader>
          <CardTitle className="text-destructive">Danger Zone</CardTitle>
          <CardDescription>
            Irreversible actions that affect your entire project.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-foreground">
                Delete this project
              </p>
              <p className="text-xs text-muted-foreground">
                Permanently delete the project and all its data including tasks,
                deliverables, and research.
              </p>
            </div>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <HugeiconsIcon
                    icon={Delete01Icon}
                    strokeWidth={2}
                    className="size-4"
                  />
                  Delete Project
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Project</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete
                    the project{" "}
                    <span className="font-medium text-foreground">
                      {project.name}
                    </span>{" "}
                    and all associated data.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="space-y-2">
                  <Label htmlFor="delete-confirm" className="text-xs">
                    Type{" "}
                    <span className="font-mono font-medium text-foreground">
                      {project.name}
                    </span>{" "}
                    to confirm
                  </Label>
                  <Input
                    id="delete-confirm"
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    placeholder={project.name}
                  />
                </div>
                <AlertDialogFooter>
                  <AlertDialogCancel onClick={() => setDeleteConfirmText("")}>
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    variant="destructive"
                    disabled={
                      deleteConfirmText !== project.name || isDeleting
                    }
                    onClick={handleDeleteProject}
                  >
                    {isDeleting ? "Deleting..." : "Delete Project"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
