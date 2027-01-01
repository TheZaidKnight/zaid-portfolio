/** Quick to start and slow to settle. Shared by the 2D page's menu and chat, and the Sanctum's panels. */
export const EASE = [0.16, 1, 0.3, 1] as const;

/** How the Sanctum preview responds to the pointer. */
export const SPRING = { type: "spring", stiffness: 320, damping: 24 } as const;
