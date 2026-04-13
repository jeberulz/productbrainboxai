"use client";

import { useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { useCurrentUser } from "@/hooks/use-current-user";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AiGenerativeIcon,
  ArrowDown01Icon,
  Calendar03Icon,
  Settings01Icon,
} from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { QUALITY_TIERS } from "@/lib/types";
import { DescriptionEnhancer } from "./description-enhancer";

interface CreateProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function getNextMonday(): string {
  const today = new Date();
  const day = today.getDay();
  const daysUntilMonday = day === 0 ? 1 : 8 - day;
  const nextMon = new Date(today);
  nextMon.setDate(today.getDate() + daysUntilMonday);
  return nextMon.toISOString().split("T")[0];
}

function formatDateISO(date: Date): string {
  return date.toISOString().split("T")[0];
}

function formatDateDisplay(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function computeWorkingDays(start: Date, end: Date): number {
  let count = 0;
  const current = new Date(start);
  current.setHours(0, 0, 0, 0);
  const endNorm = new Date(end);
  endNorm.setHours(0, 0, 0, 0);

  while (current <= endNorm) {
    const dow = current.getDay();
    if (dow !== 0 && dow !== 6) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }
  return count;
}

function computeEndDate(startDate: string, sprintDays: number): string {
  const start = new Date(startDate + "T00:00:00");
  let workDaysCounted = 0;
  const date = new Date(start);

  while (workDaysCounted < sprintDays) {
    const dow = date.getDay();
    if (dow !== 0 && dow !== 6) {
      workDaysCounted++;
    }
    if (workDaysCounted < sprintDays) {
      date.setDate(date.getDate() + 1);
    }
  }

  return date.toISOString().split("T")[0];
}

const SPRINT_DURATIONS = [
  { value: 7, label: "7 days" },
  { value: 10, label: "10 days" },
  { value: 14, label: "14 days" },
  { value: 21, label: "21 days" },
];

const PROJECT_TYPES = [
  { value: "full-product-design", label: "Full Product Design" },
  { value: "website-redesign", label: "Website Redesign" },
  { value: "design-system-build", label: "Design System Build" },
  { value: "ux-audit", label: "UX Audit" },
  { value: "mobile-app-design", label: "Mobile App Design" },
  { value: "dashboard-design", label: "Dashboard Design" },
  { value: "portfolio-project", label: "Portfolio Project" },
  { value: "landing-page", label: "Landing Page" },
  { value: "other", label: "Other" },
];

const FOCUS_AREAS = [
  "Research",
  "Branding",
  "Visual Identity",
  "Design System",
  "Website",
  "Product UI",
  "Onboarding",
  "Prototyping",
  "Handoff",
  "Comms Strategy",
];

export function CreateProjectDialog({
  open,
  onOpenChange,
}: CreateProjectDialogProps) {
  const { user } = useCurrentUser();
  const router = useRouter();
  const createProject = useMutation(api.projects.create);

  // Subscription / quota
  const subscription = useQuery(api.subscriptions.getForCurrentUser);
  const remaining = Math.max(0, (subscription?.generationsLimit ?? 2) - (subscription?.generationsUsed ?? 0));
  const canUsePremium = subscription?.plan !== "free";

  // Quick mode fields
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sprintDuration, setSprintDuration] = useState(14);
  const [qualityTier, setQualityTier] = useState<"standard" | "premium">("standard");

  // Full mode fields
  const [moreOptionsOpen, setMoreOptionsOpen] = useState(false);
  const [projectType, setProjectType] = useState("");
  const [selectedFocusAreas, setSelectedFocusAreas] = useState<string[]>([]);
  const [targetAudience, setTargetAudience] = useState("");
  const [knownCompetitors, setKnownCompetitors] = useState("");
  const [includeResearch, setIncludeResearch] = useState(true);

  // Custom date mode
  const [durationMode, setDurationMode] = useState<"preset" | "custom">(
    "preset"
  );
  const [customStartDate, setCustomStartDate] = useState<Date | undefined>(
    undefined
  );
  const [customEndDate, setCustomEndDate] = useState<Date | undefined>(
    undefined
  );
  const [startPickerOpen, setStartPickerOpen] = useState(false);
  const [endPickerOpen, setEndPickerOpen] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Computed dates
  const presetStartDate = useMemo(() => getNextMonday(), []);

  const startDate = useMemo(() => {
    if (durationMode === "custom" && customStartDate) {
      return formatDateISO(customStartDate);
    }
    return presetStartDate;
  }, [durationMode, customStartDate, presetStartDate]);

  const endDate = useMemo(() => {
    if (durationMode === "custom" && customEndDate) {
      return formatDateISO(customEndDate);
    }
    return computeEndDate(presetStartDate, sprintDuration);
  }, [durationMode, customEndDate, presetStartDate, sprintDuration]);

  const effectiveSprintDuration = useMemo(() => {
    if (durationMode === "custom" && customStartDate && customEndDate) {
      return computeWorkingDays(customStartDate, customEndDate);
    }
    return sprintDuration;
  }, [durationMode, customStartDate, customEndDate, sprintDuration]);

  const resetForm = useCallback(() => {
    setName("");
    setDescription("");
    setSprintDuration(14);
    setDurationMode("preset");
    setCustomStartDate(undefined);
    setCustomEndDate(undefined);
    setQualityTier("standard");
    setMoreOptionsOpen(false);
    setProjectType("");
    setSelectedFocusAreas([]);
    setTargetAudience("");
    setKnownCompetitors("");
    setIncludeResearch(true);
  }, []);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) resetForm();
      onOpenChange(nextOpen);
    },
    [onOpenChange, resetForm]
  );

  const toggleFocusArea = useCallback((area: string) => {
    setSelectedFocusAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  }, []);

  const handlePresetDuration = useCallback((value: number) => {
    setDurationMode("preset");
    setSprintDuration(value);
  }, []);

  const handleCustomMode = useCallback(() => {
    setDurationMode("custom");
    setCustomStartDate(new Date(presetStartDate + "T00:00:00"));
    setCustomEndDate(
      new Date(
        computeEndDate(presetStartDate, sprintDuration) + "T00:00:00"
      )
    );
  }, [presetStartDate, sprintDuration]);

  const isCustomInvalid =
    durationMode === "custom" &&
    (!customStartDate || !customEndDate || effectiveSprintDuration < 1);

  const handleSubmit = useCallback(
    async (generatePlan: boolean) => {
      if (!user?.id) {
        toast.error("You must be signed in to create a project");
        return;
      }

      const trimmedName = name.trim();
      if (!trimmedName) {
        toast.error("Project name is required");
        return;
      }

      const trimmedDescription = description.trim();
      if (generatePlan && !trimmedDescription) {
        toast.error(
          "Add a project description so the AI can generate a relevant plan."
        );
        return;
      }

      const slug = generateSlug(trimmedName);
      if (!slug) {
        toast.error(
          "Project name must contain at least one alphanumeric character"
        );
        return;
      }

      setIsSubmitting(true);

      try {
        await createProject({
          name: trimmedName,
          description: trimmedDescription,
          slug,
          status: "active",
          startDate,
          endDate,
          ...(generatePlan
            ? {
                generatePlan: true,
                qualityTier,
                sprintDuration: effectiveSprintDuration,
                projectType: projectType || undefined,
                focusAreas:
                  selectedFocusAreas.length > 0
                    ? selectedFocusAreas
                    : undefined,
                targetAudience: targetAudience.trim() || undefined,
                knownCompetitors: knownCompetitors.trim() || undefined,
                includeResearch,
              }
            : { sprintDuration: effectiveSprintDuration }),
        });

        if (generatePlan) {
          toast.success("Generating your sprint plan...");
        } else {
          toast.success("Project created successfully");
        }

        handleOpenChange(false);
        router.push(`/${slug}`);
      } catch (err) {
        const message = err instanceof Error ? err.message : "";
        if (message.includes("QUOTA_EXCEEDED")) {
          toast.error("You're out of generations this month.", {
            description: "Upgrade to Pro for more.",
            action: {
              label: "Upgrade",
              onClick: () => {
                handleOpenChange(false);
                router.push("/settings#billing");
              },
            },
          });
        } else {
          toast.error("Failed to create project. Please try again.");
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      name,
      description,
      user,
      createProject,
      handleOpenChange,
      router,
      startDate,
      endDate,
      qualityTier,
      effectiveSprintDuration,
      projectType,
      selectedFocusAreas,
      targetAudience,
      knownCompetitors,
      includeResearch,
    ]
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Project</DialogTitle>
          <DialogDescription>
            Set up a new design project. Add details and let AI generate your
            sprint plan.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          {/* Name */}
          <div className="grid gap-1.5">
            <Label htmlFor="project-name">
              Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="project-name"
              placeholder="e.g. Mobile Banking Redesign"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
            {name.trim() && (
              <p className="text-xs text-muted-foreground">
                Slug: {generateSlug(name.trim()) || "---"}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="grid gap-1.5">
            <Label htmlFor="project-description">
              Description <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="project-description"
              placeholder="Describe the project scope, goals, and what you're designing. The more detail, the better the AI plan."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-20 resize-none"
            />
            <div className="flex items-center justify-between">
              <DescriptionEnhancer
                description={description}
                onDescriptionChange={setDescription}
                projectContext={{
                  name: name.trim() || undefined,
                  projectType: projectType || undefined,
                  focusAreas:
                    selectedFocusAreas.length > 0
                      ? selectedFocusAreas
                      : undefined,
                }}
                disabled={isSubmitting}
              />
              {description.trim().length > 0 &&
                description.trim().split(/\s+/).length < 10 && (
                  <p className="text-xs text-muted-foreground">
                    A more detailed description will produce a better sprint
                    plan.
                  </p>
                )}
            </div>
          </div>

          {/* Sprint Duration */}
          <div className="grid gap-1.5">
            <Label>Sprint Duration</Label>
            <div className="flex gap-2">
              {SPRINT_DURATIONS.map((d) => (
                <Button
                  key={d.value}
                  type="button"
                  variant={
                    durationMode === "preset" && sprintDuration === d.value
                      ? "default"
                      : "outline"
                  }
                  size="sm"
                  className="flex-1"
                  onClick={() => handlePresetDuration(d.value)}
                >
                  {d.label}
                </Button>
              ))}
              <Button
                type="button"
                variant={durationMode === "custom" ? "default" : "outline"}
                size="sm"
                className="flex-1"
                onClick={handleCustomMode}
              >
                Custom
              </Button>
            </div>

            {durationMode === "custom" && (
              <div className="mt-1 grid grid-cols-2 gap-3">
                <div className="grid gap-1">
                  <Label className="text-xs text-muted-foreground">
                    Start Date
                  </Label>
                  <Popover
                    open={startPickerOpen}
                    onOpenChange={setStartPickerOpen}
                  >
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full justify-start text-left font-normal"
                      >
                        <HugeiconsIcon icon={Calendar03Icon} size={14} />
                        {customStartDate
                          ? formatDateDisplay(customStartDate)
                          : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={customStartDate}
                        onSelect={(date) => {
                          setCustomStartDate(date);
                          setStartPickerOpen(false);
                          if (customEndDate && date && date > customEndDate) {
                            setCustomEndDate(undefined);
                          }
                        }}
                        disabled={{ before: new Date() }}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="grid gap-1">
                  <Label className="text-xs text-muted-foreground">
                    End Date
                  </Label>
                  <Popover
                    open={endPickerOpen}
                    onOpenChange={setEndPickerOpen}
                  >
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full justify-start text-left font-normal"
                      >
                        <HugeiconsIcon icon={Calendar03Icon} size={14} />
                        {customEndDate
                          ? formatDateDisplay(customEndDate)
                          : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={customEndDate}
                        onSelect={(date) => {
                          setCustomEndDate(date);
                          setEndPickerOpen(false);
                        }}
                        disabled={
                          customStartDate
                            ? { before: customStartDate }
                            : { before: new Date() }
                        }
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            )}

            <p className="text-xs text-muted-foreground">
              {durationMode === "preset" ? (
                <>
                  {startDate} to {endDate}
                </>
              ) : customStartDate && customEndDate ? (
                <>
                  {effectiveSprintDuration} working days (Mon&ndash;Fri)
                </>
              ) : (
                "Select both a start and end date"
              )}
            </p>

            {durationMode === "custom" &&
              customStartDate &&
              customEndDate &&
              effectiveSprintDuration < 1 && (
                <p className="text-xs text-destructive">
                  Sprint must include at least 1 working day
                </p>
              )}
          </div>

          {/* Quality Tier */}
          <div className="grid gap-1.5">
            <Label>Generation Quality</Label>
            <div className="grid grid-cols-2 gap-2">
              {QUALITY_TIERS.map((tier) => {
                const isDisabled = tier.value === "premium" && !canUsePremium;
                const isSelected = qualityTier === tier.value;
                return (
                  <button
                    key={tier.value}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => setQualityTier(tier.value)}
                    className={cn(
                      "relative flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors",
                      isSelected
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/40",
                      isDisabled && "cursor-not-allowed opacity-50"
                    )}
                  >
                    <span className="text-sm font-medium">{tier.label}</span>
                    <span className="text-xs text-muted-foreground">{tier.description}</span>
                    <span className="text-[10px] text-muted-foreground/70">{tier.badge}</span>
                    {isDisabled && (
                      <span className="absolute top-2 right-2 rounded-full border px-1.5 py-0.5 text-[10px] text-muted-foreground">
                        Pro
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground">
              {remaining > 0 ? (
                <>
                  {remaining} generation{remaining !== 1 ? "s" : ""} remaining
                  this month
                </>
              ) : (
                <>
                  No generations remaining this month.{" "}
                  <Link
                    href="/settings#billing"
                    className="text-primary underline-offset-2 hover:underline"
                    onClick={() => handleOpenChange(false)}
                  >
                    Upgrade to Pro
                  </Link>{" "}
                  for more.
                </>
              )}
            </p>
          </div>

          {/* More Options (Collapsible) */}
          <Collapsible
            open={moreOptionsOpen}
            onOpenChange={setMoreOptionsOpen}
          >
            <CollapsibleTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full justify-between text-muted-foreground"
              >
                <span className="flex items-center gap-2">
                  <HugeiconsIcon icon={Settings01Icon} size={16} />
                  More options
                </span>
                <HugeiconsIcon
                  icon={ArrowDown01Icon}
                  size={16}
                  className={`transition-transform ${moreOptionsOpen ? "rotate-180" : ""}`}
                />
              </Button>
            </CollapsibleTrigger>

            <CollapsibleContent className="mt-3 grid gap-4 rounded-lg border border-border p-4">
              {/* Project Type */}
              <div className="grid gap-1.5">
                <Label htmlFor="project-type">Project Type</Label>
                <Select value={projectType} onValueChange={setProjectType}>
                  <SelectTrigger id="project-type">
                    <SelectValue placeholder="Let AI decide" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROJECT_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Focus Areas */}
              <div className="grid gap-1.5">
                <Label>Focus Areas</Label>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Focus areas">
                  {FOCUS_AREAS.map((area) => (
                    <Badge
                      key={area}
                      asChild
                      variant={
                        selectedFocusAreas.includes(area)
                          ? "default"
                          : "outline"
                      }
                      className="cursor-pointer select-none"
                    >
                      <button
                        type="button"
                        onClick={() => toggleFocusArea(area)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            toggleFocusArea(area);
                          }
                        }}
                        aria-pressed={selectedFocusAreas.includes(area)}
                      >
                        {area}
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Target Audience */}
              <div className="grid gap-1.5">
                <Label htmlFor="target-audience">Target Audience</Label>
                <Input
                  id="target-audience"
                  placeholder="e.g. SMB owners, marketing managers, support leads"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                />
              </div>

              {/* Known Competitors */}
              <div className="grid gap-1.5">
                <Label htmlFor="known-competitors">Known Competitors</Label>
                <Input
                  id="known-competitors"
                  placeholder="e.g. Intercom, Drift, Tidio"
                  value={knownCompetitors}
                  onChange={(e) => setKnownCompetitors(e.target.value)}
                />
              </div>

              {/* Include Research */}
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="include-research"
                  className="cursor-pointer"
                >
                  Include research brief
                </Label>
                <Switch
                  id="include-research"
                  checked={includeResearch}
                  onCheckedChange={setIncludeResearch}
                />
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Action Buttons */}
          <DialogFooter className="flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleSubmit(false)}
              disabled={isSubmitting || !name.trim() || isCustomInvalid}
              className="sm:order-1"
            >
              Create Empty Project
            </Button>
            <Button
              type="button"
              onClick={() => handleSubmit(true)}
              disabled={
                isSubmitting ||
                !name.trim() ||
                !description.trim() ||
                isCustomInvalid ||
                remaining <= 0
              }
              className="sm:order-2"
            >
              <HugeiconsIcon icon={AiGenerativeIcon} size={16} />
              {isSubmitting
                ? "Creating..."
                : remaining <= 0
                  ? "No Generations Remaining"
                  : "Generate Sprint Plan"}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
