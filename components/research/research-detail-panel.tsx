"use client";

import {
  useState,
  useCallback,
  useEffect,
  useRef,
  type KeyboardEvent,
} from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Edit01Icon,
  Cancel01Icon,
  Tick01Icon,
  Add01Icon,
  Note01Icon,
} from "@hugeicons/core-free-icons";
import type { Research } from "@/lib/types";

interface ResearchDetailPanelProps {
  entry: Research | null;
  entries: Research[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigate: (entry: Research) => void;
  isOwner: boolean;
  canComment: boolean;
}

const CATEGORY_LABELS: Record<string, string> = {
  competitor: "Competitor",
  heuristic: "Heuristic",
  persona: "Persona",
  reference: "Reference",
  note: "Note",
};

const CATEGORY_COLORS: Record<string, string> = {
  competitor: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  heuristic: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  persona: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  reference: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  note: "bg-muted text-muted-foreground border-border",
};

function getScoreColor(score: number): string {
  if (score <= 3) return "bg-destructive/10 text-destructive border-destructive/20";
  if (score <= 6) return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
  return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
}

const markdownComponents = {
  h2: ({ children }: { children?: React.ReactNode }) => (
    <h2 className="mt-5 mb-2 text-sm font-semibold text-foreground first:mt-0">
      {children}
    </h2>
  ),
  h3: ({ children }: { children?: React.ReactNode }) => (
    <h3 className="mt-4 mb-1.5 text-xs font-semibold text-foreground">
      {children}
    </h3>
  ),
  h4: ({ children }: { children?: React.ReactNode }) => (
    <h4 className="mt-3 mb-1 text-xs font-medium text-foreground">
      {children}
    </h4>
  ),
  p: ({ children }: { children?: React.ReactNode }) => (
    <p className="mb-2 text-xs leading-relaxed text-foreground">{children}</p>
  ),
  ul: ({ children }: { children?: React.ReactNode }) => (
    <ul className="mb-2 list-disc space-y-1 pl-5 text-xs">{children}</ul>
  ),
  ol: ({ children }: { children?: React.ReactNode }) => (
    <ol className="mb-2 list-decimal space-y-1 pl-5 text-xs">{children}</ol>
  ),
  li: ({ children }: { children?: React.ReactNode }) => (
    <li className="text-xs leading-relaxed text-foreground">{children}</li>
  ),
  a: ({
    href,
    children,
  }: {
    href?: string;
    children?: React.ReactNode;
  }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-primary hover:underline"
    >
      {children}
    </a>
  ),
  strong: ({ children }: { children?: React.ReactNode }) => (
    <strong className="font-semibold text-foreground">{children}</strong>
  ),
  em: ({ children }: { children?: React.ReactNode }) => (
    <em className="italic text-foreground">{children}</em>
  ),
  code: ({ children }: { children?: React.ReactNode }) => (
    <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px]">
      {children}
    </code>
  ),
  pre: ({ children }: { children?: React.ReactNode }) => (
    <pre className="mb-2 overflow-x-auto rounded-md bg-muted p-3">
      {children}
    </pre>
  ),
  blockquote: ({ children }: { children?: React.ReactNode }) => (
    <blockquote className="mb-2 border-l-2 border-primary/30 pl-3 text-xs italic text-muted-foreground">
      {children}
    </blockquote>
  ),
  table: ({ children }: { children?: React.ReactNode }) => (
    <div className="mb-2 overflow-x-auto">
      <table className="w-full text-xs">{children}</table>
    </div>
  ),
  th: ({ children }: { children?: React.ReactNode }) => (
    <th className="border border-border bg-muted/50 px-2 py-1 text-left text-xs font-medium">
      {children}
    </th>
  ),
  td: ({ children }: { children?: React.ReactNode }) => (
    <td className="border border-border px-2 py-1 text-xs">{children}</td>
  ),
};

export function ResearchDetailPanel({
  entry,
  entries,
  open,
  onOpenChange,
  onNavigate,
  isOwner,
  canComment,
}: ResearchDetailPanelProps) {
  const updateEntry = useMutation(api.research.update);
  const updateNotes = useMutation(api.research.updateNotes);

  // Edit states
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState("");
  const [isEditingContent, setIsEditingContent] = useState(false);
  const [editedContent, setEditedContent] = useState("");
  const [isEditingScore, setIsEditingScore] = useState(false);
  const [editedScore, setEditedScore] = useState("");
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [editedNotes, setEditedNotes] = useState("");
  const [newTag, setNewTag] = useState("");
  const [isAddingTag, setIsAddingTag] = useState(false);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const contentTextareaRef = useRef<HTMLTextAreaElement>(null);
  const notesTextareaRef = useRef<HTMLTextAreaElement>(null);
  const tagInputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const prevEntryIdRef = useRef<string | null>(null);

  // Reset edit states when entry changes (during render, not in effect)
  if (entry?._id !== prevEntryIdRef.current) {
    prevEntryIdRef.current = entry?._id ?? null;
    if (isEditingTitle) setIsEditingTitle(false);
    if (isEditingContent) setIsEditingContent(false);
    if (isEditingScore) setIsEditingScore(false);
    if (isEditingNotes) setIsEditingNotes(false);
    if (isAddingTag) setIsAddingTag(false);
    if (newTag) setNewTag("");
  }

  // --- Title editing ---
  const startEditingTitle = useCallback(() => {
    if (!isOwner || !entry) return;
    setEditedTitle(entry.title);
    setIsEditingTitle(true);
    requestAnimationFrame(() => titleInputRef.current?.select());
  }, [isOwner, entry]);

  const saveTitle = useCallback(async () => {
    if (!entry) return;
    const trimmed = editedTitle.trim();
    if (!trimmed) {
      toast.error("Title cannot be empty");
      return;
    }
    setIsEditingTitle(false);
    if (trimmed !== entry.title) {
      try {
        await updateEntry({ id: entry._id, title: trimmed });
        toast.success("Title updated");
      } catch {
        toast.error("Failed to update title");
      }
    }
  }, [entry, editedTitle, updateEntry]);

  const cancelTitle = useCallback(() => {
    setIsEditingTitle(false);
  }, []);

  // --- Content editing ---
  const startEditingContent = useCallback(() => {
    if (!isOwner || !entry) return;
    setEditedContent(entry.content);
    setIsEditingContent(true);
    requestAnimationFrame(() => contentTextareaRef.current?.focus());
  }, [isOwner, entry]);

  const saveContent = useCallback(async () => {
    if (!entry) return;
    setIsEditingContent(false);
    const trimmed = editedContent.trim();
    if (trimmed !== entry.content) {
      try {
        await updateEntry({ id: entry._id, content: trimmed });
        toast.success("Content updated");
      } catch {
        toast.error("Failed to update content");
      }
    }
  }, [entry, editedContent, updateEntry]);

  const cancelContent = useCallback(() => {
    setIsEditingContent(false);
  }, []);

  // --- Score editing ---
  const startEditingScore = useCallback(() => {
    if (!isOwner || !entry) return;
    setEditedScore(entry.score !== undefined ? String(entry.score) : "");
    setIsEditingScore(true);
  }, [isOwner, entry]);

  const saveScore = useCallback(async () => {
    if (!entry) return;
    const trimmed = (editedScore ?? "").trim();
    if (trimmed === "") {
      return;
    }
    const num = parseInt(trimmed, 10);
    if (isNaN(num) || num < 1 || num > 10) {
      toast.error("Score must be between 1 and 10");
      return;
    }
    setIsEditingScore(false);
    if (num !== entry.score) {
      try {
        await updateEntry({ id: entry._id, score: num });
        toast.success("Score updated");
      } catch {
        toast.error("Failed to update score");
      }
    }
  }, [entry, editedScore, updateEntry]);

  // --- Tag editing ---
  const addTag = useCallback(async () => {
    if (!entry) return;
    const trimmed = newTag.trim().toLowerCase();
    if (!trimmed) return;
    if (entry.tags.includes(trimmed)) {
      setNewTag("");
      return;
    }
    try {
      await updateEntry({ id: entry._id, tags: [...entry.tags, trimmed] });
      setNewTag("");
      toast.success("Tag added");
    } catch {
      toast.error("Failed to add tag");
    }
  }, [entry, newTag, updateEntry]);

  const removeTag = useCallback(
    async (tag: string) => {
      if (!entry) return;
      try {
        await updateEntry({
          id: entry._id,
          tags: entry.tags.filter((t) => t !== tag),
        });
        toast.success("Tag removed");
      } catch {
        toast.error("Failed to remove tag");
      }
    },
    [entry, updateEntry]
  );

  // --- Notes editing ---
  const startEditingNotes = useCallback(() => {
    if (!canComment || !entry) return;
    setEditedNotes(entry.notes ?? "");
    setIsEditingNotes(true);
    requestAnimationFrame(() => notesTextareaRef.current?.focus());
  }, [canComment, entry]);

  const saveNotes = useCallback(async () => {
    if (!entry) return;
    setIsEditingNotes(false);
    const trimmed = editedNotes.trim();
    if (trimmed !== (entry.notes ?? "")) {
      try {
        await updateNotes({ id: entry._id, notes: trimmed });
        toast.success("Notes updated");
      } catch {
        toast.error("Failed to update notes");
      }
    }
  }, [entry, editedNotes, updateNotes]);

  const cancelNotes = useCallback(() => {
    setIsEditingNotes(false);
  }, []);

  // --- Keyboard navigation ---
  useEffect(() => {
    if (!open || !entry) return;

    function handleKeyDown(e: globalThis.KeyboardEvent) {
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      if (isInput) return;

      if (e.key === "j" || e.key === "ArrowDown") {
        e.preventDefault();
        const idx = entries.findIndex((en) => en._id === entry!._id);
        const next = entries[(idx + 1) % entries.length];
        if (next) onNavigate(next);
      } else if (e.key === "k" || e.key === "ArrowUp") {
        e.preventDefault();
        const idx = entries.findIndex((en) => en._id === entry!._id);
        const prev = entries[(idx - 1 + entries.length) % entries.length];
        if (prev) onNavigate(prev);
      } else if (e.key === "e" && isOwner) {
        e.preventDefault();
        if (!isEditingContent) {
          startEditingContent();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    open,
    entry,
    entries,
    onNavigate,
    isOwner,
    isEditingContent,
    startEditingContent,
  ]);

  if (!entry) return null;

  const hasScore =
    entry.category === "competitor" || entry.category === "heuristic";
  const currentIndex = entries.findIndex((e) => e._id === entry._id);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-[560px]"
        showCloseButton
      >
        <SheetHeader className="sr-only">
          <SheetTitle>{entry.title}</SheetTitle>
        </SheetHeader>

        <ScrollArea className="h-full">
          <div ref={panelRef} className="flex flex-col">
            {/* Category badge + navigation hint */}
            <div className="flex items-center justify-between px-4 pt-4 pb-2">
              <Badge
                variant="outline"
                className={`text-[10px] ${CATEGORY_COLORS[entry.category]}`}
              >
                {CATEGORY_LABELS[entry.category]}
              </Badge>
              {entries.length > 1 && (
                <span className="text-[10px] text-muted-foreground">
                  {currentIndex + 1} / {entries.length} &middot; j/k to navigate
                </span>
              )}
            </div>

            {/* Title */}
            <div className="px-4 pb-2">
              {isEditingTitle ? (
                <div className="flex items-center gap-2">
                  <Input
                    ref={titleInputRef}
                    value={editedTitle}
                    onChange={(e) => setEditedTitle(e.target.value)}
                    onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                      if (e.key === "Enter") saveTitle();
                      if (e.key === "Escape") cancelTitle();
                    }}
                    onBlur={(e) => {
                      const next = e.relatedTarget as HTMLElement | null;
                      if (next?.getAttribute?.("data-cancel") === "title-cancel")
                        return;
                      saveTitle();
                    }}
                    className="text-base font-semibold"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    data-cancel="title-cancel"
                    onClick={cancelTitle}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <h2
                  className={`text-base font-semibold text-foreground ${
                    isOwner
                      ? "cursor-text rounded-sm transition-colors hover:bg-muted/30"
                      : ""
                  }`}
                  onClick={startEditingTitle}
                >
                  {entry.title}
                </h2>
              )}
            </div>

            {/* Score (for competitor/heuristic) */}
            {hasScore && (
              <div className="flex items-center gap-2 px-4 pb-3">
                <span className="text-[10px] font-medium text-muted-foreground">
                  Score
                </span>
                {isEditingScore ? (
                  <div className="flex items-center gap-1.5">
                    <Input
                      type="number"
                      min={1}
                      max={10}
                      value={editedScore}
                      onChange={(e) => setEditedScore(e.target.value)}
                      onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                        if (e.key === "Enter") saveScore();
                        if (e.key === "Escape") setIsEditingScore(false);
                      }}
                      onBlur={saveScore}
                      className="h-7 w-16 text-xs"
                      autoFocus
                    />
                    <span className="text-[10px] text-muted-foreground">
                      / 10
                    </span>
                  </div>
                ) : entry.score !== undefined ? (
                  <button
                    type="button"
                    className={`flex items-center gap-1.5 ${
                      isOwner ? "cursor-pointer" : ""
                    }`}
                    onClick={startEditingScore}
                    disabled={!isOwner}
                  >
                    <div
                      className={`flex size-7 items-center justify-center rounded-full border ${getScoreColor(entry.score)}`}
                    >
                      <span className="text-xs font-semibold">
                        {entry.score}
                      </span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">
                      / 10
                    </span>
                  </button>
                ) : isOwner ? (
                  <button
                    type="button"
                    className="text-[10px] text-muted-foreground/60 hover:text-muted-foreground"
                    onClick={startEditingScore}
                  >
                    Add score
                  </button>
                ) : (
                  <span className="text-[10px] text-muted-foreground/60">
                    No score
                  </span>
                )}
              </div>
            )}

            <Separator />

            {/* Content */}
            <div className="flex flex-col gap-2 px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Content
                </span>
                {isOwner && !isEditingContent && (
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={startEditingContent}
                  >
                    <HugeiconsIcon
                      icon={Edit01Icon}
                      strokeWidth={2}
                      className="size-3.5 text-muted-foreground"
                    />
                    <span className="sr-only">Edit content</span>
                  </Button>
                )}
              </div>

              {isEditingContent ? (
                <div className="flex flex-col gap-2">
                  <Textarea
                    ref={contentTextareaRef}
                    value={editedContent}
                    onChange={(e) => setEditedContent(e.target.value)}
                    onKeyDown={(e: KeyboardEvent<HTMLTextAreaElement>) => {
                      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                        e.preventDefault();
                        saveContent();
                      }
                      if (e.key === "Escape") {
                        e.preventDefault();
                        cancelContent();
                      }
                    }}
                    placeholder="Research content (supports markdown)..."
                    className="min-h-48 text-xs"
                  />
                  <div className="flex items-center gap-2">
                    <Button size="sm" onClick={saveContent}>
                      <HugeiconsIcon
                        icon={Tick01Icon}
                        strokeWidth={2}
                        className="mr-1 size-3.5"
                      />
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={cancelContent}
                    >
                      Cancel
                    </Button>
                    <span className="text-[10px] text-muted-foreground">
                      Cmd+Enter to save
                    </span>
                  </div>
                </div>
              ) : entry.content ? (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={markdownComponents}
                >
                  {entry.content}
                </ReactMarkdown>
              ) : (
                <p className="text-xs text-muted-foreground/60">
                  {isOwner ? "Click edit to add content..." : "No content"}
                </p>
              )}
            </div>

            <Separator />

            {/* Tags */}
            <div className="flex flex-col gap-2 px-4 py-3">
              <span className="text-xs font-medium text-muted-foreground">
                Tags
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {entry.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="gap-1 text-[10px]"
                  >
                    {tag}
                    {isOwner && (
                      <button
                        type="button"
                        className="ml-0.5 rounded-full hover:bg-foreground/10"
                        onClick={() => removeTag(tag)}
                      >
                        <HugeiconsIcon
                          icon={Cancel01Icon}
                          strokeWidth={2}
                          className="size-2.5"
                        />
                        <span className="sr-only">Remove {tag}</span>
                      </button>
                    )}
                  </Badge>
                ))}

                {isOwner &&
                  (isAddingTag ? (
                    <Input
                      ref={tagInputRef}
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                        if (e.key === "Enter" || e.key === ",") {
                          e.preventDefault();
                          addTag();
                        }
                        if (e.key === "Escape") {
                          setIsAddingTag(false);
                          setNewTag("");
                        }
                      }}
                      onBlur={() => {
                        if (newTag.trim()) addTag();
                        setIsAddingTag(false);
                      }}
                      placeholder="Add tag..."
                      className="h-6 w-24 text-[10px]"
                      autoFocus
                    />
                  ) : (
                    <button
                      type="button"
                      className="flex items-center gap-0.5 rounded-md border border-dashed border-border px-1.5 py-0.5 text-[10px] text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground"
                      onClick={() => {
                        setIsAddingTag(true);
                        requestAnimationFrame(
                          () => tagInputRef.current?.focus()
                        );
                      }}
                    >
                      <HugeiconsIcon
                        icon={Add01Icon}
                        strokeWidth={2}
                        className="size-2.5"
                      />
                      Add
                    </button>
                  ))}

                {!isOwner && entry.tags.length === 0 && (
                  <span className="text-[10px] text-muted-foreground/60">
                    No tags
                  </span>
                )}
              </div>
            </div>

            <Separator />

            {/* Notes section */}
            <div className="flex flex-col gap-2 px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <HugeiconsIcon
                    icon={Note01Icon}
                    strokeWidth={2}
                    className="size-3.5 text-muted-foreground"
                  />
                  <span className="text-xs font-medium text-muted-foreground">
                    Notes
                  </span>
                </div>
                {canComment && !isEditingNotes && (
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={startEditingNotes}
                  >
                    <HugeiconsIcon
                      icon={Edit01Icon}
                      strokeWidth={2}
                      className="size-3.5 text-muted-foreground"
                    />
                    <span className="sr-only">Edit notes</span>
                  </Button>
                )}
              </div>

              {isEditingNotes ? (
                <div className="flex flex-col gap-2">
                  <Textarea
                    ref={notesTextareaRef}
                    value={editedNotes}
                    onChange={(e) => setEditedNotes(e.target.value)}
                    onKeyDown={(e: KeyboardEvent<HTMLTextAreaElement>) => {
                      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                        e.preventDefault();
                        saveNotes();
                      }
                      if (e.key === "Escape") {
                        e.preventDefault();
                        cancelNotes();
                      }
                    }}
                    placeholder="Add your notes and observations..."
                    className="min-h-24 text-xs"
                  />
                  <div className="flex items-center gap-2">
                    <Button size="sm" onClick={saveNotes}>
                      <HugeiconsIcon
                        icon={Tick01Icon}
                        strokeWidth={2}
                        className="mr-1 size-3.5"
                      />
                      Save
                    </Button>
                    <Button size="sm" variant="ghost" onClick={cancelNotes}>
                      Cancel
                    </Button>
                    <span className="text-[10px] text-muted-foreground">
                      Cmd+Enter to save
                    </span>
                  </div>
                </div>
              ) : entry.notes ? (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={markdownComponents}
                >
                  {entry.notes}
                </ReactMarkdown>
              ) : (
                <p
                  className={`text-xs text-muted-foreground/60 ${
                    canComment
                      ? "cursor-text rounded-sm transition-colors hover:bg-muted/30"
                      : ""
                  }`}
                  onClick={canComment ? startEditingNotes : undefined}
                >
                  {canComment
                    ? "Add your notes and observations..."
                    : "No notes"}
                </p>
              )}
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
