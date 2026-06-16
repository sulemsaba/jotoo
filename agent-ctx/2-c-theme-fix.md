# Task 2-c: Fix subsidiaries.tsx for light/dark theme support

## Summary
Applied theme-aware class replacements to `/home/z/my-project/src/components/subsidiaries.tsx`.

## Changes Made

| Original | Replacement |
|---|---|
| `bg-dark-bg` | `bg-background` |
| `text-white` (standalone) | `text-foreground` |
| `text-white/80` | `text-foreground/80` |
| `text-white/50` | `text-foreground/50` |
| `bg-white/[0.02]` | `dark:bg-white/[0.02] bg-black/[0.02]` |
| `bg-white/[0.03]` | `dark:bg-white/[0.03] bg-black/[0.03]` |
| `bg-white/[0.04]` | `dark:bg-white/[0.04] hover:bg-black/[0.04]` |
| `bg-white/[0.05]` | `dark:bg-white/[0.05] bg-black/[0.05]` |
| `border-white/[0.06]` | `dark:border-white/[0.06] border-black/[0.06]` |
| `border-white/[0.1]` | `dark:hover:border-white/[0.1] hover:border-black/[0.1]` |
| `hover:bg-white/[0.04]` | `dark:hover:bg-white/[0.04] hover:bg-black/[0.04]` |
| `hover:text-white` | `hover:text-foreground` |
| `group-hover:text-white` | `group-hover:text-foreground` |
| `group-hover:text-white/50` | `group-hover:text-foreground/50` |
| `from-dark-bg` | `dark:from-dark-bg from-background` |
| `via-dark-bg/40` | `dark:via-dark-bg/40 via-background/40` |

## Preserved
- All icons, data, animations, structure unchanged
- `text-muted-foreground/70` and `text-muted-foreground/40` kept as-is (already theme-aware)
- Accent color classes untouched

## Verification
- `bun run lint` passes with no errors
- Dev server compiles successfully
