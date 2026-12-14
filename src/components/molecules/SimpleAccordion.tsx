import { useState } from "react";
import { Plus, Minus } from "lucide-react";

export default function SimpleAccordion({}) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="bg-muted p-4 mt-6 rounded-md text-md leading-relaxed text-primary/80 sm:text-lg flex flex-row gap-4 items-center group cursor-pointer max-w-fit">
      <p>View incision comparison</p>
      <Plus
        aria-hidden="true"
        className="size-5 shrink-0 text-icon group-open:hidden"
        onClick={() => setIsOpen(!isOpen)}
      />
      <Minus
        aria-hidden="true"
        className="hidden size-5 shrink-0 text-icon group-open:block"
        onClick={() => setIsOpen(!isOpen)}
      />
    </div>
  );
}
