import Navbar from "@/components/layout/Navbar";
import CaseStudies from "@/components/sections/CaseStudies";
import Chat from "@/components/sections/Chat";
import Contact from "@/components/sections/Contact";
import Experience from "@/components/sections/Experience";
import Hero from "@/components/sections/Hero";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";
import Reveals from "@/components/ui/Reveals";
import ViewSwitcher from "@/components/ViewSwitcher";

export default function Home() {
  return (
    <ViewSwitcher>
      <Reveals>
        <Navbar />
        <main>
          <Hero />
          <Projects />
          <CaseStudies />
          <Experience />
          <Skills />
          <Chat />
        </main>
        <Contact />
      </Reveals>
    </ViewSwitcher>
  );
}
