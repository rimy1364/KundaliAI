import { Button } from "@/components/ui/button";

const SUGGESTED_QUESTIONS = [
  "What does my Lagna say about my personality?",
  "What is my current Mahadasha and how will it affect me?",
  "Do I have any yogas or doshas I should know about?",
  "How is my career path indicated in this chart?",
  "What does my chart say about marriage and relationships?",
];

interface SuggestedQuestionsProps {
  onSelect: (question: string) => void;
  disabled?: boolean;
}

export function SuggestedQuestions({ onSelect, disabled }: SuggestedQuestionsProps) {
  return (
    <div className="space-y-2">
      <p className="text-sm text-kundali-muted">Try asking:</p>
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((question) => (
          <Button
            key={question}
            variant="outline"
            size="sm"
            disabled={disabled}
            className="border-kundali-border bg-kundali-card text-kundali-text hover:bg-kundali-amethyst/10 hover:text-kundali-text"
            onClick={() => onSelect(question)}
          >
            {question}
          </Button>
        ))}
      </div>
    </div>
  );
}
