import Words from "@/components/ui/Words";
import { clsx } from "clsx";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  /** "light" is for the off-white blocks, where the text is dark. */
  tone?: "dark" | "light";
}

export default function SectionHeading({ title, subtitle, tone = "dark" }: SectionHeadingProps) {
  return (
    <div data-reveal className="mb-12">
      <h2
        data-title
        className={clsx(
          "text-[clamp(2.75rem,7vw,5.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em]",
          tone === "light" ? "text-espresso" : "text-champagne"
        )}
      >
        <Words text={title} />
      </h2>
      {subtitle && (
        <p className={clsx("mt-5 max-w-[55ch] text-lg leading-relaxed", tone === "light" ? "text-mocha" : "text-sand")}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
