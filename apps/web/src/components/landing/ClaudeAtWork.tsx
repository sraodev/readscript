import Image from "next/image";
import claudePicture from "./mac-claude.webp";
import { at } from "./parts";

/** A real request to Claude, and the script it left in the app. On the home page both arrive with the scroll. */
export function ClaudeAtWork({ moving = false }: { moving?: boolean }) {
  return (
    <div className="relative lg:pb-[8%]">
      <div className={`${moving ? "scroll-arrive" : ""} glass rounded-[clamp(18px,2vw,28px)] p-1.5 sm:p-2 lg:ml-auto lg:w-[74%]`}>
        <Image
          src={claudePicture}
          alt="The ReadScript window with a new script in the list, Maya's Birthday Toast, written by Claude"
          unoptimized
          className="h-auto w-full rounded-[clamp(12px,1.5vw,20px)]"
        />
      </div>
      <div
        className={`${moving ? "scroll-words" : ""} glass relative mx-auto -mt-10 flex max-w-[460px] flex-col gap-5 rounded-[clamp(20px,2vw,28px)] p-5 text-[17px] leading-relaxed sm:p-7 lg:absolute lg:bottom-0 lg:left-0 lg:mt-0 lg:w-[40%]`}
      >
        <p style={at(0, 4)} className="ml-8 self-end rounded-[18px] bg-white/10 px-4 py-2.5">
          Write a 30-second toast for Maya’s birthday and put it in ReadScript.
        </p>
        <div style={at(1, 4)}>
          <p className="text-sm text-[#a1a1aa]">Claude used</p>
          <p className="mt-1 font-mono text-[15px] text-[#c4b5fd]">create_script</p>
        </div>
        <p style={at(2, 4)}>The toast is saved in ReadScript as “Maya’s Birthday Toast”.</p>
      </div>
    </div>
  );
}
