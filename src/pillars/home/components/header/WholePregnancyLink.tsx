import { Button } from "@sixthshift/design-system/button";
import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { useHomePage } from "../../contexts/HomePageContext";

/** The way to the timeline, open at the week peeked at. */
export function WholePregnancyLink() {
  const { week, peeking } = useHomePage();
  return (
    <Button asChild inline intent="brand" className="min-h-11 gap-1">
      <Link to="/timeline" search={peeking && week !== null ? { at: week } : {}}>
        The whole pregnancy
        <ChevronRight aria-hidden size={16} />
      </Link>
    </Button>
  );
}
