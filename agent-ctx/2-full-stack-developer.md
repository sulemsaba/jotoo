# Task 2 - full-stack-developer

## Task: Create a full Reyes Holdings-style Careers page for JOTOFA GROUP

### Previous Context
- Tasks 1-4 established the project: Next.js 16 with App Router, page-based routing via PageProvider context, Deriv-style navbar, JOTOFA branding (navy #002040, accent cyan #00BFFF), 5 subsidiaries with distinct colors, light/dark theme support

### Work Completed
- Completely rewrote `/home/z/my-project/src/components/careers.tsx` (186 lines → ~480 lines)
- Replaced simple card layout with full Reyes Holdings-style careers page
- Implemented all 9 required sections:
  1. **Top Nav Bar**: "CAREERS" title left, links + Sign In button right
  2. **Sub Navigation Bar**: 7 horizontal scrollable tabs with colored dots + active border indicator
  3. **Hero Banner**: Full-width background image with multiply overlay, logo, title, subtitle, CTA
  4. **Search Card**: Toggle (Search/Matching), keyword input, category dropdown, search button
  5. **Filter Bar**: Categories + Company dropdowns, clear button (conditional)
  6. **Job Listings Card**: Results count, expand/collapse rows, colored accents, Apply Now, pagination
  7. **Empty State**: Briefcase icon, message, "View All Positions" button
  8. **Talent Community**: Dark navy bg, 2-column layout, Join Now CTA
  9. **WhatsApp Floating Button**: Fixed bottom-right, green circle, SVG icon, wa.me link

### Technical Details
- All state managed with useState/useMemo/useCallback
- Filtering works across: sub-nav tabs, keyword search, category dropdown, company dropdown
- Pagination with 5 jobs per page
- All dropdowns close on outside click
- Mobile responsive (flex-col on mobile, flex-row on desktop)
- Dark mode support via `dark:` prefix classes
- Uses JOTOFA theme tokens: `text-jotofa-accent`, `bg-utec-cyan`, `text-courier-orange`, etc.
- WhatsApp SVG icon as inline component
- Lint passes clean, dev server compiles successfully

### Files Modified
- `/home/z/my-project/src/components/careers.tsx` — Complete rewrite
- `/home/z/my-project/worklog.md` — Appended task 5 record
