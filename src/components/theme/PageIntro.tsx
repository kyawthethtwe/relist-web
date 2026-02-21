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
        <div className="bg-gradient-to-r from-amber-100/70 via-orange-50 to-teal-50 px-5 py-7 md:px-8 md:py-8">
          {kicker && <p className="page-kicker mb-2">{kicker}</p>}
          <h1 className="page-title">{title}</h1>
          {description && <p className="page-subtitle max-w-3xl">{description}</p>}
          {actions && <div className="mt-5">{actions}</div>}
        </div>
      </div>
    </section>
  );
};

export default PageIntro;
