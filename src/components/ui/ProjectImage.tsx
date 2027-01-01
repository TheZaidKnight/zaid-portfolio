"use client";
import { useState } from "react";
import Image from "next/image";
import type { Project } from "@/data/projects";

const LINE = "rgba(244,217,160,0.07)";

interface ProjectImageProps {
  project: Project;
  sizes: string;
}

/**
 * Project screenshot that fills its (positioned) parent. A titled cover sits
 * underneath and stays visible while `image` is unset, missing or loading.
 */
export default function ProjectImage({ project, sizes }: ProjectImageProps) {
  const [status, setStatus] = useState<"loading" | "loaded" | "missing">("loading");

  return (
    <>
      <div
        aria-hidden
        className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-gradient-to-br from-espresso-raised to-espresso px-6 text-center text-sand"
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(${LINE} 1px, transparent 1px), linear-gradient(90deg, ${LINE} 1px, transparent 1px)`,
            backgroundSize: "28px 28px",
          }}
        />
        <p className="font-display relative text-xl font-semibold text-champagne">{project.title}</p>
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
