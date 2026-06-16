# Task 2-b: Fix about.tsx for light/dark theme support

## Summary
Applied theme-aware replacements to `/home/z/my-project/src/components/about.tsx` for proper light/dark mode support.

## Changes Applied
| Pattern | Replacement |
|---|---|
| `bg-dark-bg` | `bg-background` |
| `text-white` (standalone, not in gradients) | `text-foreground` |
| `bg-white/[0.02]` | `dark:bg-white/[0.02] bg-black/[0.02]` |
| `bg-white/[0.04]` | `dark:bg-white/[0.04] bg-black/[0.04]` |
| `border-white/[0.06]` | `dark:border-white/[0.06] border-black/[0.06]` |
| `border-white/[0.10]` | `dark:border-white/[0.10] border-black/[0.10]` |
| `border-white/[0.12]` | `dark:border-white/[0.12] border-black/[0.12]` |
| `hover:border-white/[0.1]` | `dark:hover:border-white/[0.1] hover:border-black/[0.1]` |
| `hover:bg-white/[0.04]` | `dark:hover:bg-white/[0.04] hover:bg-black/[0.04]` |
| `from-dark-bg` | `dark:from-dark-bg from-background` |
| `via-dark-card/30` | `dark:via-dark-card/30 via-background` |
| `to-dark-bg` | `dark:to-dark-bg to-background` |
| `ring-dark-bg` | `dark:ring-dark-bg ring-background` |

## What was preserved
- All icons, data arrays (highlights, timeline), animations, component structure
- Import statements and component exports
- Brand colors (jotofa-gold, utec-cyan, cleaning-green, courier-orange) untouched
- ScrollReveal, StaggerContainer, StaggerItem usage unchanged

## Result
The component now renders correctly in both light and dark themes, with dark mode preserving the original dark aesthetic and light mode using appropriate light-friendly alternatives.
