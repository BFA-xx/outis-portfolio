import { Hero } from "@/components/sections/Hero";
import { Work } from "@/components/sections/Work";
import { Status } from "@/components/sections/Status";
import { Play } from "@/components/sections/Play";
import { Start } from "@/components/sections/Start";
import { Notes } from "@/components/sections/Notes";
import { Log, Stack } from "@/components/sections/Log";

export default function Home() {
  return (
    <>
      <Hero />
      <Work />
      <Status />
      <Play />
      <Start />
      <Notes />
      <Log />
      <Stack />
    </>
  );
}
