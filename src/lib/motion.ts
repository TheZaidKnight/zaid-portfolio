/** Quick to start and slow to settle. Shared by every entrance on the 2D pages. */
export const EASE = [0.16, 1, 0.3, 1] as const;

/** Props that make a motion element rise into place the first time it scrolls into view. */
export function reveal(delay = 0, y = 40) {
  return {
    initial: { opacity: 0, y },
    // The timing sits here rather than on the element, so hover effects don't inherit the delay.
    whileInView: { opacity: 1, y: 0, transition: { duration: 0.7, delay, ease: EASE } },
    viewport: { once: true, amount: "some" as const },
  };
}

/** How cards and buttons respond to the pointer. */
export const SPRING = { type: "spring", stiffness: 320, damping: 24 } as const;
