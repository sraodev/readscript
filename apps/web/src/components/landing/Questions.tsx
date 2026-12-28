import type { ReactNode } from "react";
import { Heading, Sheet, SOURCE_CODE, Wrap } from "./parts";

const LINK = "underline decoration-site-cream/30 underline-offset-4 transition-colors hover:text-site-cream";

const QUESTIONS: { question: string; answer: ReactNode }[] = [
  {
    question: "What is ReadScript?",
    answer:
      "ReadScript is a free teleprompter that runs in your browser and as a Mac app. It puts your script beside the camera and scrolls at the speed you set. On a Mac it can also follow your voice and open from the camera notch.",
  },
  {
    question: "Is it free?",
    answer: (
      <>
        Yes. There is no account and no paid plan, and the{" "}
        <a href={SOURCE_CODE} className={LINK}>
          code is open source
        </a>
        .
      </>
    ),
  },
  {
    question: "Where are my scripts kept?",
    answer: (
      <>
        In your browser, or on your Mac. ReadScript has no server for them. This website counts visits with Google
        Analytics. See{" "}
        <a href={`${SOURCE_CODE}/blob/main/docs/user/privacy.md`} className={LINK}>
          what leaves your computer
        </a>
        .
      </>
    ),
  },
  {
    question: "Does it follow my voice?",
    answer:
      "The Mac app does. Your Mac recognises your speech when it supports your language. Otherwise macOS sends the audio to Apple. The web app scrolls at the speed you set.",
  },
  {
    question: "Can people on a video call see my script?",
    answer: "Not through your camera. If you share your whole screen, they can.",
  },
  {
    question: "Which Macs does it run on?",
    answer:
      "Macs with Apple silicon, on macOS 13 or later. On a Mac without a notch, the Island sits at the top of the screen.",
  },
];

export function Questions() {
  return (
    <Sheet id="questions" tone="ink" labelledBy="questions-title" className="pt-[clamp(64px,8vw,112px)] pb-[clamp(96px,10vw,144px)]">
      <Wrap>
        <Heading id="questions-title">Questions</Heading>

        <div className="mt-[clamp(32px,4vw,56px)] border-b border-site-cream/10">
          {QUESTIONS.map(({ question, answer }) => (
            <div key={question} className="site-rise flex flex-wrap items-baseline gap-x-12 gap-y-2 border-t border-site-cream/10 py-7">
              <h3 className="flex-[1_1_360px] text-[clamp(22px,2.2vw,30px)] leading-[1.2] font-medium tracking-[-0.025em]">
                {question}
              </h3>
              <p className="max-w-[620px] flex-[1_1_320px] text-[17px] text-site-cream-2">{answer}</p>
            </div>
          ))}
        </div>
      </Wrap>
    </Sheet>
  );
}
