import { Heading, Story } from "@/components/onboarding/shared";
import { OnboardingFlow } from "@/components/onboarding/flow";

const sarah = require("../../../../assets/app/review-sarah-v1.png");
const daniel = require("../../../../assets/app/review-daniel-v1.png");

function ScreenContent() {
  return (
    <>
      <Heading
        tag="Shared moments"
        title={"A little space.\nA meaningful moment."}
      />
      <Story
        image={sarah}
        name="Sarah"
        quote="“A simple way to put my thoughts into words.”"
        body="I opened the chat after a busy day. Having a gentle question to start with made it easier to talk about what was on my mind."
      />
      <Story
        image={daniel}
        name="Daniel"
        quote="“Helpful when I don’t know how to begin a prayer.”"
        body="I liked having a starting point for my own prayer. The paper-style conversation feels warm and easy to read."
      />
    </>
  );
}

export default function Screen() {
  return <OnboardingFlow screen={13} Content={ScreenContent} />;
}
