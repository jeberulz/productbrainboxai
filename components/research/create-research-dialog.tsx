"use client";

import { useState, useCallback, type FormEvent } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import type { ResearchCategory } from "@/lib/types";
import type { Id } from "@/convex/_generated/dataModel";

interface CreateResearchDialogProps {
  projectId: Id<"projects">;
  existingEntryCount: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultCategory?: ResearchCategory;
}

const CATEGORY_LABELS: Record<ResearchCategory, string> = {
  competitor: "Competitor",
  heuristic: "Heuristic",
  persona: "Persona",
  reference: "Reference",
  note: "Note",
};

const SCOREABLE_CATEGORIES: ResearchCategory[] = ["competitor", "heuristic"];

export function CreateResearchDialog({
  projectId,
  existingEntryCount,
  open,
  onOpenChange,
  defaultCategory = "competitor",
}: CreateResearchDialogProps) {
  const createEntry = useMutation(api.research.create);

  const [category, setCategory] = useState<ResearchCategory>(defaultCategory);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [score, setScore] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const showScore = SCOREABLE_CATEGORIES.includes(category);

  const resetForm = useCallback(() => {
    setCategory(defaultCategory);
    setTitle("");
    setContent("");
    setTagsInput("");
    setScore("");
  }, [defaultCategory]);

  // Sync category when defaultCategory changes and dialog opens
  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        setCategory(defaultCategory);
      }
      onOpenChange(nextOpen);
    },
    [defaultCategory, onOpenChange]
  );

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (!title.trim()) return;

      setIsSubmitting(true);

      const tags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const parsedScore = showScore && score ? parseInt(score, 10) : undefined;
      if (
        parsedScore !== undefined &&
        (isNaN(parsedScore) || parsedScore < 1 || parsedScore > 10)
      ) {
        toast.error("Score must be between 1 and 10");
        setIsSubmitting(false);
        return;
      }

      try {
        await createEntry({
          projectId,
          category,
          title: title.trim(),
          content: content.trim(),
          score: parsedScore,
          tags,
          order: existingEntryCount,
        });

        toast.success(`${CATEGORY_LABELS[category]} created`);
        resetForm();
        onOpenChange(false);
      } catch {
        toast.error(`Failed to create ${CATEGORY_LABELS[category].toLowerCase()}`);
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      title,
      content,
      tagsInput,
      score,
      category,
      showScore,
      projectId,
      existingEntryCount,
      createEntry,
      resetForm,
      onOpenChange,
    ]
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Research Entry</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Category */}
          <div className="flex flex-col gap-1.5">
            <Label>Category</Label>
            <Select
              value={category}
              onValueChange={(val) => setCategory(val as ResearchCategory)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="research-title">Title</Label>
            <Input
              id="research-title"
              placeholder={
                category === "persona"
                  ? "Persona name"
                  : category === "competitor"
                    ? "Competitor name"
                    : "Entry title"
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </div>

          {/* Content */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="research-content">Content</Label>
            <Textarea
              id="research-content"
              placeholder={
                category === "reference"
                  ? "URL, description, or notes..."
                  : category === "persona"
                    ? "Demographics, goals, pain points..."
                    : "Analysis, observations, notes..."
              }
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-24"
            />
          </div>

          {/* Score (only for competitors and heuristics) */}
          {showScore && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="research-score">Score (1-10)</Label>
              <Input
                id="research-score"
                type="number"
                min={1}
                max={10}
                placeholder="Rate 1-10"
                value={score}
                onChange={(e) => setScore(e.target.value)}
              />
            </div>
          )}

          {/* Tags */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="research-tags">Tags</Label>
            <Input
              id="research-tags"
              placeholder="Comma-separated tags (e.g. UX, mobile, pricing)"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
            <p className="text-[10px] text-muted-foreground">
              Separate multiple tags with commas
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!title.trim() || isSubmitting}>
              {isSubmitting ? "Creating..." : "Add Entry"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
