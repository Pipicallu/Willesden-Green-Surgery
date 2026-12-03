import type { ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/molecules/accordion";

type InlineDisclosureProps = {
  title: string;
  children: ReactNode;
};

export default function InlineDisclosure({ title, children }: InlineDisclosureProps) {
  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="details" className="border-0">
        <AccordionTrigger className="group min-h-12 w-fit max-w-full flex-none items-center gap-3 rounded-full border border-border bg-card px-4 py-3 text-base hover:no-underline sm:text-lg [&>svg]:hidden">
          <span className="min-w-0">{title}</span>
          <span aria-hidden="true" className="shrink-0 text-icon">
            <Plus className="size-5 group-data-[state=open]:hidden" />
            <Minus className="hidden size-5 group-data-[state=open]:block" />
          </span>
        </AccordionTrigger>
        <AccordionContent className="max-w-3xl space-y-4 pt-4 pb-2 text-primary/80">
          {children}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
