"use client";

import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  CardAction,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete01Icon } from "@hugeicons/core-free-icons";
import type { Research } from "@/lib/types";

interface CompetitorCardProps {
  entry: Research;
  canEdit: boolean;
  onClick?: () => void;
}

function getScoreColor(score: number): string {
  if (score <= 3) return "bg-destructive/10 text-destructive";
  if (score <= 6) return "bg-yellow-500/10 text-yellow-500";
  return "bg-emerald-500/10 text-emerald-500";
}

function getScoreBorderColor(score: number): string {
  if (score <= 3) return "border-destructive/20";
  if (score <= 6) return "border-yellow-500/20";
  return "border-emerald-500/20";
}

export function CompetitorCard({ entry, canEdit, onClick }: CompetitorCardProps) {
  const removeEntry = useMutation(api.research.remove);

  const handleDelete = async () => {
    try {
      await removeEntry({ id: entry._id });
      toast.success("Competitor removed");
    } catch {
      toast.error("Failed to remove competitor");
    }
  };

  return (
    <Card
      className={`group relative transition-colors${onClick ? " cursor-pointer hover:bg-muted/30" : ""}`}
      onClick={onClick}
      {...(onClick ? { role: "button", tabIndex: 0 } : {})}
    >
      <CardHeader>
        <CardTitle className="pr-8">{entry.title}</CardTitle>
        {canEdit && (
          <CardAction>
            <Button
              variant="ghost"
              size="icon-xs"
              className="opacity-0 transition-opacity group-hover:opacity-100"
              onClick={(e) => { e.stopPropagation(); handleDelete(); }}
            >
              <HugeiconsIcon
                icon={Delete01Icon}
                strokeWidth={2}
                className="size-3.5 text-muted-foreground"
              />
              <span className="sr-only">Delete</span>
            </Button>
          </CardAction>
        )}
        {entry.score !== undefined && (
          <div className="flex items-center gap-2">
            <div
              className={`flex size-8 items-center justify-center rounded-full border ${getScoreColor(entry.score)} ${getScoreBorderColor(entry.score)}`}
            >
              <span className="text-xs font-semibold">{entry.score}</span>
            </div>
            <span className="text-xs text-muted-foreground">/10</span>
          </div>
        )}
      </CardHeader>

      <CardContent>
        <CardDescription className="line-clamp-3">
          {entry.content}
        </CardDescription>
      </CardContent>

      {entry.tags.length > 0 && (
        <CardFooter className="flex-wrap gap-1.5">
          {entry.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-[10px]">
              {tag}
            </Badge>
          ))}
        </CardFooter>
      )}
    </Card>
  );
}
