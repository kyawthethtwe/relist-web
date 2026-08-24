"use client";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { initialsOf } from "@/lib/utils";
import React from "react";
import { toast } from "sonner";
import ListingSection from "./ListingSection";
import type { ListingMock } from "./listing-mock";

/**
 * TODO: MOCK — there is no questions/messages API. The thread below is
 * fabricated in `listing-mock.ts` and the composer only acknowledges the
 * submit; nothing is persisted. Replace with a real Q&A (or messaging)
 * endpoint — `POST /products/:id/questions` plus a seller answer relation.
 */
const ListingQuestions = ({ mock, sellerName }: { mock: ListingMock; sellerName: string }) => {
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft.trim()) return;

    setOpen(false);
    setDraft("");
    toast.info("Questions aren't live yet — nothing was sent to the seller.");
  };

  return (
    <ListingSection
      action={
        <button
          className="text-[13.5px] font-bold text-lime-dark hover:underline"
          onClick={() => setOpen(true)}
          type="button"
        >
          Ask a question
        </button>
      }
      title="Questions"
    >
      <div className="flex flex-col rounded-[16px] border border-line bg-white px-7 py-2">
        {mock.questions.map((question, index) => (
          <div
            className={`flex flex-col gap-3 py-[22px] ${index > 0 ? "border-t border-line-soft" : ""}`}
            key={question.id}
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ink-soft text-[10px] font-extrabold text-paper">
                {initialsOf(question.author)}
              </span>
              <span className="text-[14px] font-bold">{question.author}</span>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-paper-faint">
                {question.askedAt}
              </span>
            </div>

            <p className="m-0 text-[15.5px] leading-[1.5] text-ink">{question.body}</p>

            {question.answer && (
              <div className="ml-9 flex gap-3 rounded-[12px] bg-paper px-4 py-3.5">
                <span className="flex h-[26px] w-[26px] flex-none items-center justify-center rounded-full bg-ink text-[10px] font-extrabold text-lime">
                  {initialsOf(question.answer.author)}
                </span>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[13.5px] font-bold">{question.answer.author}</span>
                    <span className="rounded-full bg-lime px-[7px] py-[3px] font-mono text-[8.5px] uppercase tracking-[0.12em]">
                      Seller
                    </span>
                  </div>
                  <span className="text-[14.5px] leading-[1.5] text-ink-soft">
                    {question.answer.body}
                  </span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <Dialog onOpenChange={setOpen} open={open}>
        <DialogContent className="max-w-md border-line bg-white sm:max-w-md">
          <DialogTitle className="text-[19px] font-extrabold tracking-[-0.02em]">
            Ask {sellerName} a question
          </DialogTitle>
          <form className="flex flex-col gap-3" onSubmit={submit}>
            <textarea
              className="min-h-[110px] w-full resize-none rounded-[12px] border border-line bg-paper px-3.5 py-3 text-[14.5px] leading-[1.5] outline-none focus:border-ink"
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Is this still available? Could you send another photo?"
              value={draft}
            />
            <button
              className="h-11 rounded-full bg-lime text-[15px] font-bold text-ink transition-colors hover:bg-lime-hover disabled:opacity-50"
              disabled={!draft.trim()}
              type="submit"
            >
              Send question
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </ListingSection>
  );
};

export default ListingQuestions;
