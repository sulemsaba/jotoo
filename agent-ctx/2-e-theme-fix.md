# Task 2-e: Fix csr.tsx for light/dark theme support

## Summary
Applied theme-aware class replacements to `/home/z/my-project/src/components/csr.tsx`.

## Changes Made
- `bg-dark-bg` → `bg-background`
- `text-white` (headings) → `text-foreground`
- `bg-white/[0.02]` → `dark:bg-white/[0.02] bg-black/[0.02]`
- `hover:bg-white/[0.04]` → `dark:hover:bg-white/[0.04] hover:bg-black/[0.04]`
- `text-white/80` → `text-foreground/80`
- `group-hover/item:text-white/80` → `group-hover/item:text-foreground/80`
- `text-white` (name) → `text-foreground`

All icons, data, animations, and structure preserved exactly. Lint passes cleanly.
