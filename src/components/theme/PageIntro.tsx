import { cn } from "@/lib/utils";
import React from "react";

interface PageIntroProps {
  kicker?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}

const PageIntro = ({ kicker, title, description, actions, className }: PageIntroProps) => {
  return (
    <section className={cn("page-shell", className)}>
      <div className="page-card overflow-hidden">
        {/* A lime rule instead of a gradient wash — the brand has no gradients. */}
        <div className="h-1.5 bg-lime" />
        <div className="px-5 py-8 md:px-8 md:py-10">
          {kicker && <p className="page-kicker mb-3">{kicker}</p>}
          <h1 className="page-title">{title}</h1>
          {description && <p className="page-subtitle max-w-3xl">{description}</p>}
          {actions && <div className="mt-6">{actions}</div>}
        </div>
      </div>
    </section>
  );
};

export default PageIntro;
