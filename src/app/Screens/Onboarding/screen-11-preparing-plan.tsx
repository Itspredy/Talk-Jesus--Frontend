import { Button, Copy } from "@/components/ui";
import { colors } from "@/components/theme";
import {
  PaperCard,
  PreparationAnimation,
  PreparationRow,
} from "@/components/onboarding-ui";
import { Heading } from "@/components/onboarding/shared";
import {
  OnboardingFlow,
  useOnboardingScreen,
} from "@/components/onboarding/flow";

function ScreenContent() {
  const { draft, name, prepared, preparationError, retryPreparation } =
    useOnboardingScreen();
  return (
    <>
      <Heading
        tag="Bringing your answers together"
        title={
          prepared
            ? name
              ? `${name}, your plan is ready.`
              : "Your plan is ready."
            : name
              ? `Shaping your starting path, ${name}.`
              : "Shaping your starting path."
        }
      />
      <PreparationAnimation prepared={prepared} />
      {[
        ["Your goal", draft.answers.goal],
        ["Your concern", draft.answers.pain],
        ["Your time", draft.answers.when],
        ["Your style", draft.answers.style],
      ].map(([key, value], index) => (
        <PreparationRow key={key} index={index} prepared={prepared}>
          <Copy style={{ fontSize: 13, lineHeight: 27 }}>
            <Copy style={{ color: colors.gold }}>✓ </Copy>
            {key}: {value || "Flexible"}
          </Copy>
        </PreparationRow>
      ))}
      {preparationError && (
        <>
          <Copy
            accessibilityRole="alert"
            style={{ color: "#a8443d", marginTop: 12 }}
          >
            {preparationError}
          </Copy>
          <Button secondary onPress={retryPreparation}>
            Try again
          </Button>
        </>
      )}
      <PaperCard style={{ marginTop: 22 }}>
        <Copy style={{ textAlign: "center", fontSize: 13, lineHeight: 20 }}>
          {prepared
            ? "Your answers have been brought together into a personal starting path."
            : "Organizing your answers into a suggested routine. No diagnosis or personal analysis."}
        </Copy>
      </PaperCard>
    </>
  );
}

export default function Screen() {
  return <OnboardingFlow screen={11} Content={ScreenContent} />;
}
