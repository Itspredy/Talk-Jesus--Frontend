import { Choice, Heading } from "./shared";
import { useOnboardingScreen } from "./flow";
import { onboardingQuestions } from "@/state/onboarding-flow";

export function QuestionScreen() {
  const { draft, name, answer } = useOnboardingScreen();
  const question = onboardingQuestions[draft.step];
  if (!question) return null;
  return (
    <>
      <Heading
        tag={question.tag}
        title={
          draft.step === 6 && name
            ? `${name}, what weighs on you?`
            : draft.step === 8 && name
              ? `How would you like to begin, ${name}?`
              : question.title
        }
        copy={question.copy}
      />
      {question.options.map(([label, display]) => (
        <Choice
          key={label}
          label={label}
          display={display}
          field={question.field}
          selected={draft.answers[question.field] === label}
          onPress={() => answer(question.field, label)}
        />
      ))}
    </>
  );
}
