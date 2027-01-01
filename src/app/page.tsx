import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/sections/Hero";
import Experience from "@/components/sections/Experience";
import Projects from "@/components/sections/Projects";
import Chat from "@/components/sections/Chat";
import ViewSwitcher from "@/components/ViewSwitcher";

export default function Home() {
  return (
    <ViewSwitcher>
      <main className="relative min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
        <Navbar />
        <Hero />
        <Experience />
        <Projects />
        <Chat />
        <Footer />
      </main>
    </ViewSwitcher>
  );
}
