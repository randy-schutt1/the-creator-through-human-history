"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { NAV } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogTrigger, DialogClose, DialogDescription, DialogTitle,
} from "@/components/ui/dialog";

export function MobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open navigation">
          <Menu className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent side="left" className="bg-sidebar p-0 text-sidebar-foreground">
        <DialogTitle className="sr-only">Navigation</DialogTitle>
        <DialogDescription className="sr-only">
          Navigate to a section of The Creator Through Human History.
        </DialogDescription>
        <div className="flex h-16 items-center gap-3 px-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-accent/20 text-sidebar-accent ring-1 ring-sidebar-accent/30">
            <span className="font-serif text-lg leading-none">ٱ</span>
          </div>
          <div className="font-serif text-sm font-semibold">The Creator</div>
        </div>
        <nav className="space-y-4 px-3 pb-6">
          {NAV.map((group) => (
            <div key={group.label}>
              <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-widest text-sidebar-muted">
                {group.label}
              </div>
              <ul className="space-y-0.5">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <DialogClose asChild>
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 rounded-md px-2.5 py-2 text-sm",
                          isActive(item.href)
                            ? "bg-sidebar-accent/15 text-sidebar-accent"
                            : "text-sidebar-foreground/80 hover:bg-white/5"
                        )}
                      >
                        <item.icon className="h-[18px] w-[18px]" />
                        {item.title}
                      </Link>
                    </DialogClose>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </DialogContent>
    </Dialog>
  );
}
