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

interface ReferenceCardProps {
  entry: Research;
  canEdit: boolean;
  onClick?: () => void;
}

export function ReferenceCard({ entry, canEdit, onClick }: ReferenceCardProps) {
  const removeEntry = useMutation(api.research.remove);

  const handleDelete = async () => {
    try {
      await removeEntry({ id: entry._id });
      toast.success("Reference removed");
    } catch {
      toast.error("Failed to remove reference");
    }
  };

  return (
    <Card className="group relative cursor-pointer transition-colors hover:bg-muted/30" onClick={onClick}>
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
