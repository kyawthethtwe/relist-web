import { Button, ButtonProps, buttonVariants } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import * as React from "react";
import { useMemo } from "react";

import { cn } from "@/lib/utils";

const Pagination = ({ className, ...props }: React.ComponentProps<"nav">) => (
  <nav
    role="navigation"
    aria-label="pagination"
    className={cn("mx-auto flex w-full justify-center", className)}
    {...props}
  />
);
Pagination.displayName = "Pagination";

const PaginationContent = React.forwardRef<HTMLUListElement, React.ComponentProps<"ul">>(
  ({ className, ...props }, ref) => (
    <ul ref={ref} className={cn("flex flex-row items-center gap-1", className)} {...props} />
  )
);
PaginationContent.displayName = "PaginationContent";

const PaginationItem = React.forwardRef<HTMLLIElement, React.ComponentProps<"li">>(
  ({ className, ...props }, ref) => <li ref={ref} className={cn("", className)} {...props} />
);
PaginationItem.displayName = "PaginationItem";

type PaginationLinkProps = {
  isActive?: boolean;
} & Pick<ButtonProps, "size"> &
  React.ComponentProps<"a">;

const PaginationLink = ({ className, isActive, size = "icon", ...props }: PaginationLinkProps) => (
  <a
    aria-current={isActive ? "page" : undefined}
    className={cn(
      buttonVariants({
        // variant: isActive ? "outline" : "ghost",
        size,
      }),
      className
    )}
    {...props}
  />
);
PaginationLink.displayName = "PaginationLink";

const PaginationPrevious = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => (
  <PaginationLink
    aria-label="Go to previous page"
    size="default"
    className={cn("gap-1 pl-2.5", className)}
    {...props}
  >
    <ChevronLeft className="h-4 w-4" />
    <span>Previous</span>
  </PaginationLink>
);
PaginationPrevious.displayName = "PaginationPrevious";

const PaginationNext = ({ className, ...props }: React.ComponentProps<typeof PaginationLink>) => (
  <PaginationLink
    aria-label="Go to next page"
    size="default"
    className={cn("gap-1 pr-2.5", className)}
    {...props}
  >
    <span>Next</span>
    <ChevronRight className="h-4 w-4" />
  </PaginationLink>
);
PaginationNext.displayName = "PaginationNext";

const PaginationEllipsis = ({ className, ...props }: React.ComponentProps<"span">) => (
  <span
    aria-hidden
    className={cn("flex h-9 w-9 items-center justify-center", className)}
    {...props}
  >
    <MoreHorizontal className="h-4 w-4" />
    <span className="sr-only">More pages</span>
  </span>
);
PaginationEllipsis.displayName = "PaginationEllipsis";

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
};

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  nextPage?: () => void;
  prevPage?: () => void;
  className?: string;
};

const RenderPagination: React.FC<PaginationProps> = ({
  className,
  currentPage,
  totalPages,
  onPageChange,
  nextPage,
  prevPage,
}) => {
  const boundaryCount = 1;
  const siblingCount = 1;

  const itemList = useMemo(() => {
    const range = (start: number, end: number) => {
      return Array.from({ length: end - start + 1 }, (_, i) => start + i);
    };

    const startPages = range(1, Math.min(boundaryCount, totalPages));
    const endPages = range(Math.max(totalPages - boundaryCount + 1, boundaryCount + 1), totalPages);

    const siblingsStart = Math.max(
      Math.min(currentPage - siblingCount, totalPages - boundaryCount - siblingCount * 2 - 1),
      boundaryCount + 2
    );

    const siblingsEnd = Math.min(
      Math.max(currentPage + siblingCount, boundaryCount + siblingCount * 2 + 2),
      endPages.length > 0 ? endPages[0] - 2 : totalPages - 1
    );

    return [
      ...startPages,
      ...(siblingsStart > boundaryCount + 2
        ? ["..."]
        : boundaryCount + 1 < totalPages - boundaryCount
          ? [boundaryCount + 1]
          : []),
      ...range(siblingsStart, siblingsEnd),
      ...(siblingsEnd < totalPages - boundaryCount - 1
        ? ["..."]
        : totalPages - boundaryCount > boundaryCount
          ? [totalPages - boundaryCount]
          : []),
      ...endPages,
    ];
  }, [currentPage, totalPages, boundaryCount, siblingCount]);

  return (
    <Pagination className={className}>
      <PaginationContent>
        {prevPage && (
          <PaginationItem>
            <Button
              className="h-10 w-auto rounded-xl border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
              onClick={prevPage}
              disabled={currentPage === 1}
              variant="outline"
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              <span className="hidden md:inline">Previous</span>
            </Button>
          </PaginationItem>
        )}
        {itemList.map((item, index) => (
          <PaginationItem key={index}>
            <Button
              className={cn(
                "h-10 w-10 rounded-xl border px-0 py-0 text-sm font-semibold shadow-sm transition-all",
                {
                  "border-primary bg-primary text-white hover:bg-primary/90": currentPage === item,
                  "border-slate-300 bg-white text-slate-700 hover:bg-slate-100":
                    currentPage !== item,
                }
              )}
              onClick={() => typeof item === "number" && onPageChange(item)}
              disabled={item === "..."}
            >
              {item === "..." ? <MoreHorizontal className="h-4 w-4 text-slate-400" /> : item}
            </Button>
          </PaginationItem>
        ))}

        {nextPage && (
          <PaginationItem>
            <Button
              className="h-10 w-auto rounded-xl border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
              onClick={nextPage}
              disabled={currentPage === totalPages}
              variant="outline"
            >
              <span className="hidden md:inline">Next</span>
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </PaginationItem>
        )}
      </PaginationContent>
    </Pagination>
  );
};

export default RenderPagination;
