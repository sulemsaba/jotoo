# Task 2-d: Fix strategy.tsx for light/dark theme support

## Summary
Applied theme-aware class replacements to `/home/z/my-project/src/components/strategy.tsx`.

## Changes Made
- `bg-gradient-to-b from-dark-bg via-dark-card/50 to-dark-bg` → `bg-gradient-to-b dark:from-dark-bg from-background dark:via-dark-card/50 via-background dark:to-dark-bg to-background`
- `text-white` (headings) → `text-foreground`
- `bg-white/[0.02]` → `dark:bg-white/[0.02] bg-black/[0.02]`
- `border-white/[0.06]` → `dark:border-white/[0.06] border-black/[0.06]`
- `hover:border-white/[0.12]` → `dark:hover:border-white/[0.12] hover:border-black/[0.12]`
- `hover:bg-white/[0.04]` → `dark:hover:bg-white/[0.04] hover:bg-black/[0.04]`

All icons, data, animations, and structure preserved exactly. Lint passes cleanly.
