"use client";

import { useState, useCallback, useRef } from "react";
import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  SparklesIcon,
  ArrowExpand01Icon,
  MagicWand01Icon,
  ArrowShrink01Icon,
  CleanIcon,
} from "@hugeicons/core-free-icons";

type EnhancementType = "expand" | "improve" | "shorten" | "fix_grammar";

const ENHANCEMENT_OPTIONS: Array<{
  type: EnhancementType;
  label: string;
  description: string;
  icon: typeof SparklesIcon;
}> = [
  {
    type: "expand",
    label: "Expand",
    description: "Add more detail and depth",
    icon: ArrowExpand01Icon,
  },
  {
    type: "improve",
    label: "Improve",
    description: "Better clarity and structure",
    icon: MagicWand01Icon,
  },
  {
    type: "shorten",
    label: "Shorten",
    description: "Make more concise",
    icon: ArrowShrink01Icon,
  },
  {
    type: "fix_grammar",
    label: "Fix spelling & grammar",
    description: "Correct errors",
    icon: CleanIcon,
  },
];

interface DescriptionEnhancerProps {
  description: string;
  onDescriptionChange: (value: string) => void;
  projectContext?: {
    name?: string;
    projectType?: string;
    focusAreas?: string[];
  };
  disabled?: boolean;
}

export function DescriptionEnhancer({
  description,
  onDescriptionChange,
  projectContext,
  disabled,
}: DescriptionEnhancerProps) {
  const [isEnhancing, setIsEnhancing] = useState(false);
  const previousDescriptionRef = useRef<string | null>(null);
  const enhanceDescription = useAction(api.ai.enhanceDescription.enhance);

  const handleEnhance = useCallback(
    async (type: EnhancementType) => {
      const trimmed = description.trim();
      if (!trimmed || isEnhancing) return;

      setIsEnhancing(true);
      previousDescriptionRef.current = description;

      try {
        const enhanced = await enhanceDescription({
          description: trimmed,
          enhancementType: type,
          projectContext: projectContext
            ? {
                name: projectContext.name || undefined,
                projectType: projectContext.projectType || undefined,
                focusAreas: projectContext.focusAreas?.length
                  ? projectContext.focusAreas
                  : undefined,
              }
            : undefined,
        });

        const previousValue = description;
        onDescriptionChange(enhanced);

        toast.success("Description enhanced", {
          action: {
            label: "Undo",
            onClick: () => onDescriptionChange(previousValue),
          },
          duration: 5000,
        });
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to enhance description. Please try again."
        );
      } finally {
        setIsEnhancing(false);
      }
    },
    [description, isEnhancing, projectContext, enhanceDescription, onDescriptionChange]
  );

  if (!description.trim()) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={disabled || isEnhancing}
          className="h-7 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
        >
          {isEnhancing ? (
            <span className="relative flex h-3.5 w-3.5 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/40" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
          ) : (
            <HugeiconsIcon icon={SparklesIcon} size={14} />
          )}
          {isEnhancing ? "Enhancing..." : "Enhance with AI"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        {ENHANCEMENT_OPTIONS.map((option) => (
          <DropdownMenuItem
            key={option.type}
            onClick={() => handleEnhance(option.type)}
            disabled={isEnhancing}
          >
            <HugeiconsIcon icon={option.icon} size={16} />
            <div className="flex flex-col">
              <span className="text-sm">{option.label}</span>
              <span className="text-xs text-muted-foreground">
                {option.description}
              </span>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
