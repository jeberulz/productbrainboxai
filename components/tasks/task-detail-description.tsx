"use client";

import { useState, useRef, useCallback, type KeyboardEvent } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface TaskDetailDescriptionProps {
  description: string;
  canEdit: boolean;
  onSave: (description: string) => void;
}

export function TaskDetailDescription({
  description,
  canEdit,
  onSave,
}: TaskDetailDescriptionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedDescription, setEditedDescription] = useState(description);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const startEditing = useCallback(() => {
    if (!canEdit) return;
    setEditedDescription(description);
    setIsEditing(true);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  }, [canEdit, description]);

  const handleSave = useCallback(() => {
    setIsEditing(false);
    const trimmed = editedDescription.trim();
    if (trimmed !== description) {
      onSave(trimmed);
    }
  }, [editedDescription, description, onSave]);

  const handleCancel = useCallback(() => {
    setEditedDescription(description);
    setIsEditing(false);
  }, [description]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      // Cmd/Ctrl+Enter to save
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleSave();
      }
      if (e.key === "Escape") {
        e.preventDefault();
        handleCancel();
      }
    },
    [handleSave, handleCancel]
  );

  return (
    <div className="flex flex-col gap-2 border-b border-border px-4 py-3">
      <span className="text-xs font-medium text-muted-foreground">
        Description
      </span>

      {isEditing ? (
        <div className="flex flex-col gap-2">
          <Textarea
            ref={textareaRef}
            value={editedDescription}
            onChange={(e) => setEditedDescription(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Add a description..."
            className="min-h-24 text-xs"
          />
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={handleSave}>
              Save
            </Button>
            <Button size="sm" variant="ghost" onClick={handleCancel}>
              Cancel
            </Button>
            <span className="text-[10px] text-muted-foreground">
              Cmd+Enter to save
            </span>
          </div>
        </div>
      ) : (
        <div
          className={
            canEdit
              ? "cursor-text rounded-sm px-1 py-1 text-xs text-foreground transition-colors hover:bg-muted/30"
              : "px-1 py-1 text-xs text-foreground"
          }
          onClick={startEditing}
        >
          {description ? (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              className="prose prose-sm dark:prose-invert max-w-none"
              components={{
                h2: ({ children }) => (
                  <h2 className="text-sm font-semibold text-foreground mt-4 mb-2 first:mt-0">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="text-xs font-semibold text-foreground mt-3 mb-1.5">
                    {children}
                  </h3>
                ),
                p: ({ children }) => (
                  <p className="text-xs text-foreground mb-2 leading-relaxed">
                    {children}
                  </p>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc pl-5 space-y-1 mb-2 text-xs">
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal pl-5 space-y-1 mb-2 text-xs">
                    {children}
                  </ol>
                ),
                li: ({ children }) => (
                  <li className="text-xs text-foreground leading-relaxed">
                    {children}
                  </li>
                ),
                a: ({ href, children }) => (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    {children}
                  </a>
                ),
                strong: ({ children }) => (
                  <strong className="font-semibold text-foreground">
                    {children}
                  </strong>
                ),
                em: ({ children }) => (
                  <em className="italic text-foreground">{children}</em>
                ),
                code: ({ children }) => (
                  <code className="bg-muted px-1 py-0.5 rounded text-[11px] font-mono">
                    {children}
                  </code>
                ),
                pre: ({ children }) => (
                  <pre className="bg-muted p-3 rounded-md overflow-x-auto mb-2">
                    {children}
                  </pre>
                ),
              }}
            >
              {description}
            </ReactMarkdown>
          ) : (
            <p className="text-muted-foreground/60">
              {canEdit ? "Click to add a description..." : "No description"}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
