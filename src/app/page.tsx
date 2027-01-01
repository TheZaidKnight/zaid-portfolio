import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/sections/Hero";
import Projects from "@/components/sections/Projects";
import Experience from "@/components/sections/Experience";
import Skills from "@/components/sections/Skills";
import Bonus3D from "@/components/sections/Bonus3D";
import Chat from "@/components/sections/Chat";
import Contact from "@/components/sections/Contact";
import SectionDivider from "@/components/ui/SectionDivider";
import ViewSwitcher from "@/components/ViewSwitcher";

export default function Home() {
  return (
    <ViewSwitcher>
      <Navbar />
      <main>
        <Hero />
        <SectionDivider />
        <Projects />
        <SectionDivider />
        <Experience />
        <SectionDivider />
        <Skills />
        <SectionDivider />
        <Chat />
        <Bonus3D />
        <Contact />
      </main>
      <Footer />
    </ViewSwitcher>
  );
}
