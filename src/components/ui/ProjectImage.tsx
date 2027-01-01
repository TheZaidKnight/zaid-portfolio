"use client";
import { useState } from "react";
import Image from "next/image";
import type { Project } from "@/data/projects";

const THEMES = {
  modern: {
    frame: "bg-gradient-to-br from-[var(--surface-2)] to-[var(--surface)] text-[var(--text-secondary)]",
    title: "font-bold text-[var(--text-primary)]",
    line: "rgba(255,255,255,0.05)",
  },
  grimoire: {
    frame: "bg-gradient-to-br from-[#2b2118] to-[#17130f] text-[#d9c39a]",
    title: "font-rpg font-semibold text-[#f6e7c8]",
    line: "rgba(200,164,92,0.09)",
  },
};

interface ProjectImageProps {
  project: Project;
  theme: keyof typeof THEMES;
  sizes: string;
}

/**
 * Project screenshot that fills its (positioned) parent. A titled cover sits
 * underneath and stays visible while `image` is unset, missing or loading.
 */
export default function ProjectImage({ project, theme, sizes }: ProjectImageProps) {
  const [status, setStatus] = useState<"loading" | "loaded" | "missing">("loading");
  const { frame, title, line } = THEMES[theme];

  return (
    <>
      <div
        aria-hidden
        className={`absolute inset-0 flex flex-col items-center justify-center gap-1 px-6 text-center ${frame}`}
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px)`,
            backgroundSize: "28px 28px",
          }}
        />
        <p className={`relative text-xl ${title}`}>{project.title}</p>
        <p className="relative text-xs">{project.tags.slice(0, 3).join(" · ")}</p>
      </div>
      {project.image && status !== "missing" && (
        <Image
          src={project.image}
          alt={`Screenshot of ${project.title}`}
          fill
          sizes={sizes}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("missing")}
          className={`object-cover object-top transition-opacity duration-300 ${
            status === "loaded" ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </>
  );
}
