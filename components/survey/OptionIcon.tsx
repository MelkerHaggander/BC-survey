import {
  BookOpen,
  BriefcaseBusiness,
  Search,
  Pencil,
  Code,
  Image as ImageIcon,
  Lightbulb,
  CalendarDays,
  Gamepad2,
  MessagesSquare,
  Ellipsis,
  Clock,
} from "lucide-react";
import type { Question } from "@/lib/survey";
const cases = {
  studies: BookOpen,
  work: BriefcaseBusiness,
  search: Search,
  writing: Pencil,
  coding: Code,
  media: ImageIcon,
  ideas: Lightbulb,
  planning: CalendarDays,
  entertainment: Gamepad2,
  companionship: MessagesSquare,
  other: Ellipsis,
};
export default function OptionIcon({
  question,
  code,
}: {
  question: Question;
  code: string;
}) {
  const Icon =
    question === "future_outlook"
      ? Clock
      : question === "use_cases"
        ? cases[code as keyof typeof cases]
        : null;
  return Icon ? (
    <Icon size={16} aria-hidden="true" className="shrink-0 text-neutral-400" />
  ) : null;
}
