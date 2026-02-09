"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import { Home01Icon, ArrowLeft01Icon } from "@hugeicons/core-free-icons";

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background p-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex flex-col items-center gap-2">
          <h1 className="text-9xl font-bold tabular-nums text-foreground/5">
            404
          </h1>
          <div className="-mt-16 flex flex-col gap-2">
            <h2 className="text-2xl font-semibold text-foreground">
              Page not found
            </h2>
            <p className="max-w-md text-sm text-muted-foreground">
              The page you&apos;re looking for doesn&apos;t exist or has been moved.
            </p>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Button variant="outline" className="gap-1.5" onClick={() => router.back()}>
          <HugeiconsIcon
            icon={ArrowLeft01Icon}
            strokeWidth={2}
            className="size-4"
          />
          <span>Go back</span>
        </Button>
        <Button asChild className="gap-1.5">
          <Link href="/">
            <HugeiconsIcon
              icon={Home01Icon}
              strokeWidth={2}
              className="size-4"
            />
            <span>Go home</span>
          </Link>
        </Button>
      </div>
    </div>
  );
}
