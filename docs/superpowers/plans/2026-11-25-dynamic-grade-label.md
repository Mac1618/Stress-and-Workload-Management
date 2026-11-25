# Dynamic Grade Label Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace every hard-coded "Grade 12" with labels driven by each section's grade, show "Adviser Portal" for advisers, and show no grade before sign-in.

**Architecture:** A new `groups.grade_level` column (7–12) is the single source of a student's grade. All label rules live as pure functions in `src/lib/labels.ts` (unit-tested with Node's built-in test runner). `groups-context` exposes the signed-in student's section, and a small hook feeds the sidebar and mobile header.

**Tech Stack:** Next.js 16 (App Router, client components), React 19, Supabase (Postgres + supabase-js), base-ui `Select`, Node 22 `node --test` with built-in TypeScript type stripping.

**Spec:** `docs/superpowers/specs/2026-11-25-dynamic-grade-label-design.md`

## Global Constraints

- Work on a branch named `dynamic-grade-label`, not `master`.
- Commit messages: plain imperative sentence like the existing history ("Add …"). **No Claude/AI attribution and no `Co-Authored-By` lines.**
- App name copy, exactly: `Workload & Stress Tracking System`.
- Adviser label, exactly: `Adviser Portal`. Unassigned-student label, exactly: `Student`.
- Section label format, exactly: `Grade 7 · Sampaguita` (middle dot U+00B7, one space on each side). A section with no grade shows its name only.
- Grades allowed: 7, 8, 9, 10, 11, 12. New sections default to 7.
- Track / Strand shows only for Grade 11 and 12.
- `src/lib/labels.ts` may only use `import type` (no runtime imports). That keeps it runnable under `node --test` without path-alias resolution.
- AGENTS.md: read `node_modules/next/dist/docs/` before using any Next.js API. This plan only changes a `metadata.title` string, so no new Next.js APIs are involved.
- Existing UI copy says "group" (e.g. "Add Group", "Give the group a name."). Keep that wording.

## Review Focus

1. **Live database not migrated yet.** The new code orders by `grade_level`, so the groups query fails until `0003` is run. The person setting up must run `0003` before starting the new code. Pinned by the USER STEP in Task 2 and the SUPABASE_SETUP.md step.
2. **Odd existing section names during conversion.** Inputs like lowercase `grade 12 - humss`, en-dash `Grade 11 – GAS`, colon `Grade 7: Rizal`, bare `Grade 12`, `Grade 125 - X`, or `STEM`. The well-formed ones convert; the rest stay untouched with no grade. Pinned by the dry-run SELECT in Task 2.
3. **Re-running `0003`.** It must not strip names again or change anything. Pinned by the re-run check in Task 2.
4. **Editing a section.** Picking a grade in the dropdown must not save a half-finished edit. Escape cancels. An empty name is rejected and the old values are kept. Pinned by the manual checks in Task 3.
5. **Long section names in the header.** The sidebar is 256px wide and the mobile bar is narrow. A name like `Grade 10 · Sampaguita-Dela Cruz Section` must truncate on one line with an ellipsis, and show the full text on hover. Pinned by the manual check in Task 4.

---

## File Structure

| File | Responsibility |
|---|---|
| Create `src/lib/labels.ts` | Every user-facing label rule: app name, grade list, section label, header label, Track/Strand visibility |
| Create `src/lib/labels.test.ts` | Unit tests for the above |
| Create `supabase/migrations/0003_group_grade_level.sql` | Adds `groups.grade_level` and converts existing "Grade N - X" names |
| Create `src/components/layout/use-brand-label.ts` | Hook: current user + their section → header label |
| Modify `package.json`, `tsconfig.json` | `npm test` script; allow `.ts` import extension in tests |
| Modify `src/types/group.ts`, `src/lib/supabase/mappers.ts` | `Group.gradeLevel` |
| Modify `src/context/groups-context.tsx` | Ordering, `addGroup(name, grade)`, `updateGroup`, `currentUserGroup` |
| Modify `src/components/admin/group-list.tsx`, `src/app/admin/groups/page.tsx` | Grade dropdown on add/edit; formatted labels |
| Modify `src/components/layout/sidebar.tsx`, `src/components/layout/mobile-nav.tsx` | Dynamic header label |
| Modify `src/components/setup/supabase-setup-notice.tsx`, `src/app/(auth)/layout.tsx`, `src/app/layout.tsx` | App name only, no grade |
| Modify `src/app/(student)/profile/page.tsx` | Formatted section; Track/Strand only for 11–12 |
| Modify `supabase/seed.sql`, `supabase/migrations/0001_init.sql`, `SUPABASE_SETUP.md` | Grade 7 sample sections; header comment; setup step |

---

### Task 1: Label rules + test runner

**Files:**
- Create: `src/lib/labels.ts`
- Create: `src/lib/labels.test.ts`
- Modify: `package.json` (scripts)
- Modify: `tsconfig.json` (compilerOptions)

**Interfaces:**
- Consumes: `Role` from `src/types/auth.ts` (type only).
- Produces:
  - `export const APP_NAME = "Workload & Stress Tracking System"`
  - `export const GRADE_LEVELS = [7, 8, 9, 10, 11, 12] as const`
  - `export type GradeLevel = (typeof GRADE_LEVELS)[number]`
  - `export interface SectionLabelInput { name: string; gradeLevel: number | null }`
  - `export function formatSectionLabel(section: SectionLabelInput): string`
  - `export function brandLabel(role: Role, section: SectionLabelInput | null, loading: boolean): string`
  - `export function showsTrackField(gradeLevel: number | null | undefined): boolean`

- [ ] **Step 0: Create the branch and commit the spec + plan**

```bash
git checkout -b dynamic-grade-label
git add docs/superpowers/specs/2026-11-25-dynamic-grade-label-design.md docs/superpowers/plans/2026-11-25-dynamic-grade-label.md
git commit -m "Add design and plan for grade-driven labels"
```

- [ ] **Step 1: Add the test script and tsconfig option**

`package.json` scripts gets:
`"test": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test \"src/**/*.test.ts\""`

`tsconfig.json` compilerOptions gets `"allowImportingTsExtensions": true` (allowed because `noEmit` is already true; needed so the test can import `./labels.ts`).

- [ ] **Step 2: Write the failing test** in `src/lib/labels.test.ts`

```ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { brandLabel, formatSectionLabel, GRADE_LEVELS, showsTrackField } from "./labels.ts";

const sampaguita = { name: "Sampaguita", gradeLevel: 7 };

test("GRADE_LEVELS is 7 through 12", () => {
  assert.deepEqual([...GRADE_LEVELS], [7, 8, 9, 10, 11, 12]);
});

test("formatSectionLabel joins grade and name", () => {
  assert.equal(formatSectionLabel(sampaguita), "Grade 7 · Sampaguita");
});

test("formatSectionLabel shows the bare name when there is no grade", () => {
  assert.equal(formatSectionLabel({ name: "Grade 12", gradeLevel: null }), "Grade 12");
});

test("brandLabel: adviser always sees Adviser Portal", () => {
  assert.equal(brandLabel("adviser", null, true), "Adviser Portal");
  assert.equal(brandLabel("adviser", sampaguita, false), "Adviser Portal");
});

test("brandLabel: student in a section sees grade and section", () => {
  assert.equal(brandLabel("student", sampaguita, false), "Grade 7 · Sampaguita");
});

test("brandLabel: student in a section with no grade sees the section name", () => {
  assert.equal(brandLabel("student", { name: "Old", gradeLevel: null }, false), "Old");
});

test("brandLabel: student with no section sees Student", () => {
  assert.equal(brandLabel("student", null, false), "Student");
});

test("brandLabel: student while loading sees nothing", () => {
  assert.equal(brandLabel("student", null, true), "");
  assert.equal(brandLabel("student", sampaguita, true), "");
});

test("showsTrackField is true only for Grade 11 and 12", () => {
  assert.deepEqual(GRADE_LEVELS.filter((g) => showsTrackField(g)), [11, 12]);
  assert.equal(showsTrackField(null), false);
  assert.equal(showsTrackField(undefined), false);
});
```

- [ ] **Step 3: Run it to verify it fails**

Run: `npm test`
Expected: FAIL, cannot find module `./labels.ts`.

- [ ] **Step 4: Implement `src/lib/labels.ts`** with the exports listed under Interfaces. Only `import type { Role } from "@/types/auth"`. In `brandLabel`, an adviser gets `"Adviser Portal"` regardless of `loading`. A student gets `""` while loading, otherwise their formatted section or `"Student"`.

- [ ] **Step 5: Run tests, typecheck, lint**

Run: `npm test` → Expected: `# pass 9`, `# fail 0`
Run: `npx tsc --noEmit` → Expected: no output
Run: `npm run lint` → Expected: no errors

- [ ] **Step 6: Commit**

```bash
git add package.json tsconfig.json src/lib/labels.ts src/lib/labels.test.ts
git commit -m "Add label rules for grades, sections, and the app header"
```

---

### Task 2: Grade column on sections (database + data layer)

**Files:**
- Create: `supabase/migrations/0003_group_grade_level.sql`
- Modify: `supabase/seed.sql:91-103`
- Modify: `supabase/migrations/0001_init.sql:1` (header comment only)
- Modify: `SUPABASE_SETUP.md:64-82` (section 3)
- Modify: `src/types/group.ts:6-9`
- Modify: `src/lib/supabase/mappers.ts:170-177`
- Modify: `src/context/groups-context.tsx:40`

**Interfaces:**
- Consumes: nothing from Task 1.
- Produces: `Group` becomes `{ id: string; name: string; gradeLevel: number | null }`. `GroupRow` gains `grade_level: number | null`. Groups arrive ordered by grade (empty grades last), then name.

- [ ] **Step 1: Write `0003_group_grade_level.sql`**

Header comment, in the style of 0002: what it does; "Run AFTER 0002 and BEFORE starting the version of the app that reads groups.grade_level"; "Safe to run more than once". Body:

```sql
alter table public.groups
  add column if not exists grade_level smallint;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'groups_grade_level_check'
  ) then
    alter table public.groups
      add constraint groups_grade_level_check
      check (grade_level between 7 and 12);
  end if;
end $$;

-- Existing sections were named "Grade N - X". Move N into grade_level and keep
-- X as the name. Anything else (including a bare "Grade N") is left alone
-- with an empty grade. "grade_level is null" makes a re-run a no-op.
update public.groups
set
  grade_level = (regexp_match(name, '^\s*grade\s+(\d+)', 'i'))[1]::smallint,
  name = btrim(regexp_replace(name, '^\s*grade\s+\d+(\s*[-–:·]\s*|\s+)', '', 'i'))
where grade_level is null
  and name ~* '^\s*grade\s+(7|8|9|10|11|12)(\s*[-–:·]\s*|\s+)\S';
```

- [ ] **Step 2: USER STEP — dry-run the conversion in the Supabase SQL Editor** (touches no data; stop and ask the user to run it and paste the result)

```sql
select v.name,
  case when v.name ~* '^\s*grade\s+(7|8|9|10|11|12)(\s*[-–:·]\s*|\s+)\S'
       then (regexp_match(v.name, '^\s*grade\s+(\d+)', 'i'))[1]::smallint end as grade_level,
  case when v.name ~* '^\s*grade\s+(7|8|9|10|11|12)(\s*[-–:·]\s*|\s+)\S'
       then btrim(regexp_replace(v.name, '^\s*grade\s+\d+(\s*[-–:·]\s*|\s+)', '', 'i'))
       else v.name end as new_name
from (values ('Grade 12 - STEM'), ('grade 12 - humss'), ('Grade 11 – GAS'),
             ('Grade 7: Rizal'), ('Grade 12'), ('STEM'), ('Grade 125 - X'),
             ('Grade 6 - Old')) as v(name);
```

Expected rows (name → grade_level, new_name):
`Grade 12 - STEM` → 12, `STEM` · `grade 12 - humss` → 12, `humss` · `Grade 11 – GAS` → 11, `GAS` · `Grade 7: Rizal` → 7, `Rizal` · `Grade 12` → null, `Grade 12` · `STEM` → null, `STEM` · `Grade 125 - X` → null, `Grade 125 - X` · `Grade 6 - Old` → null, `Grade 6 - Old`.
If any row differs, fix the patterns in both the migration and this query before going on.

- [ ] **Step 3: Update seed, 0001 comment, setup doc**

`seed.sql` groups block inserts `(grade_level, name)` values `(7, 'Sampaguita')`, `(7, 'Rizal')`, `(7, 'Mabini')`, keeping the `where not exists` guard and the existing "No Unassigned row" comment.
`0001_init.sql` line 1 becomes `-- Workload & Stress Tracking System — initial schema`.
`SUPABASE_SETUP.md` section 3: insert a new step 4 for `0003_group_grade_level.sql`, worded like step 3 ("adds a grade to each section and converts existing 'Grade N - X' names; safe to re-run"). Renumber the seed step to 5. Change its "3 default groups (GAS/STEM/HUMSS)" to "3 sample Grade 7 sections (Sampaguita, Rizal, Mabini)". Add one line: projects already set up only need to run 0003.

- [ ] **Step 4: Add `gradeLevel` to `Group`, `grade_level` to `GroupRow`, map it in `rowToGroup`**

- [ ] **Step 5: Order groups by grade, then name** at `groups-context.tsx:40`:
`supabase.from("groups").select("*").order("grade_level", { ascending: true, nullsFirst: false }).order("name")`

- [ ] **Step 6: USER STEP — run `0003` on the real project, then re-run it**

Ask the user to run the full `0003` file in the SQL Editor, then `select name, grade_level from public.groups order by grade_level nulls last, name;`. Expected: the old sample sections show as `GAS`/`STEM`/`HUMSS` with grade 12. Then run `0003` a second time. Expected: success, and the same select returns identical rows.

- [ ] **Step 7: Typecheck, lint, tests**

Run: `npx tsc --noEmit` → no output. Run: `npm run lint` → no errors. Run: `npm test` → `# fail 0`.

- [ ] **Step 8: Commit**

```bash
git add supabase/ SUPABASE_SETUP.md src/types/group.ts src/lib/supabase/mappers.ts src/context/groups-context.tsx
git commit -m "Add a grade to each section and convert existing section names"
```

---

### Task 3: Grade dropdown on the Groups page

**Files:**
- Modify: `src/context/groups-context.tsx` (interface lines 19-20, `addGroup` 150-160, `renameGroup` 162-175, value/deps 265-294)
- Modify: `src/components/admin/group-list.tsx`
- Modify: `src/app/admin/groups/page.tsx:18-19, 80-81, 93, 103`

**Interfaces:**
- Consumes: `GRADE_LEVELS`, `GradeLevel`, `formatSectionLabel` (Task 1); `Group.gradeLevel` (Task 2).
- Produces:
  - `addGroup: (name: string, gradeLevel: GradeLevel) => Promise<ActionResult>`
  - `updateGroup: (id: string, name: string, gradeLevel: GradeLevel | null) => Promise<ActionResult>` (replaces `renameGroup`, which is removed)
  - `GroupList` props: `onAdd: (name: string, gradeLevel: GradeLevel) => Promise<ActionResult>`, `onUpdate: (id: string, name: string, gradeLevel: GradeLevel | null) => Promise<ActionResult>` (replaces `onRename`)

- [ ] **Step 1: Context.** `addGroup` inserts `{ name: trimmed, grade_level: gradeLevel }`. `updateGroup` updates `{ name: trimmed, grade_level: gradeLevel }`. Both keep the existing empty-name error `"Give the group a name."` and finish with `await refetch()` so the list re-sorts. Remove `renameGroup` from the interface, value, and deps.

- [ ] **Step 2: `GroupList`.**
  - Row text is `formatSectionLabel(group)`.
  - The menu item "Rename" becomes "Edit" (keep the Pencil icon).
  - **Edit row:** a grade `Select` + name `Input` + a "Save" button. The select starts at `group.gradeLevel`, with placeholder `No grade` when it's null. Enter in the input saves and Escape cancels. **Nothing saves on blur** (remove the input's `onBlur={commitRename}`). Save calls `update.run(id, id, name, grade)`.
  - **Add row:** a grade `Select` defaulting to `7` + the existing name `Input` (placeholder "Group name") + "Add". Keep the existing Enter/Escape behaviour. Reset the grade to 7 after a successful add.
  - Use the project `Select` from `@/components/ui/select`, following `src/app/admin/recommendations/page.tsx:135-151`. Values are strings `"7"`…`"12"`, converted with `Number(v) as GradeLevel`. The trigger must read `Grade 7`, not `7`; pass base-ui's `items` prop to `Select` so `SelectValue` shows the label.
  - Both rows must fit the 280px column without horizontal scroll. Wrapping to two lines is fine.

- [ ] **Step 3: Groups page.** Pass `onAdd={addGroup}` and `onUpdate={updateGroup}`. Both the card title and `targetGroupName` use `formatSectionLabel(selectedGroup)` when a group is selected, keeping the existing fallbacks (`"Select a group"` / `null`).

- [ ] **Step 4: Typecheck, lint, tests**

Run: `npx tsc --noEmit` → no output. Run: `npm run lint` → no errors. Run: `npm test` → `# fail 0`.

- [ ] **Step 5: USER STEP — manual check** (`npm run dev`, sign in as the adviser, open Groups)
  - Add "Narra" with Grade 8. The list shows `Grade 8 · Narra`, sorted after the Grade 7 sections and before Grade 12.
  - Edit it: change the grade in the dropdown. Nothing saves until you press Save or Enter. Escape restores the old values.
  - Clear the name and Save: you get "Give the group a name." and the row keeps its old values.

- [ ] **Step 6: Commit**

```bash
git add src/context/groups-context.tsx src/components/admin/group-list.tsx src/app/admin/groups/page.tsx
git commit -m "Let advisers set a section's grade on the Groups page"
```

---

### Task 4: Header labels and pre-sign-in screens

**Files:**
- Modify: `src/context/groups-context.tsx` (interface + value/deps)
- Create: `src/components/layout/use-brand-label.ts`
- Modify: `src/components/layout/sidebar.tsx:17-33`
- Modify: `src/components/layout/mobile-nav.tsx:25-27, 47-49`
- Modify: `src/components/setup/supabase-setup-notice.tsx:10-15`
- Modify: `src/app/(auth)/layout.tsx:14-19`
- Modify: `src/app/layout.tsx:16`

**Interfaces:**
- Consumes: `brandLabel`, `APP_NAME` (Task 1); `Group` (Task 2).
- Produces:
  - `GroupsContextValue.currentUserGroup: Group | null`. This is the signed-in user's section, found via `students` → `groupId` → `groups`. It's `null` for advisers, for unassigned students, and while loading.
  - `export function useBrandLabel(): string` in `use-brand-label.ts` (`"use client"`). It returns `""` when there's no `currentUser`, otherwise `brandLabel(currentUser.role, currentUserGroup, loading)`.

- [ ] **Step 1: Add `currentUserGroup`** to the context with `useMemo`, and add it to the value and deps.

- [ ] **Step 2: Create `useBrandLabel`** using `useAuth()` and `useGroups()`.

- [ ] **Step 3: Sidebar.** `SidebarBrand` renders `useBrandLabel()` as the top line: `<p className="min-h-5 truncate text-sm font-semibold text-white" title={label}>`. Add `min-w-0` on the `leading-tight` wrapper so `truncate` works in the flex row. The second line ("Workload & Stress / Tracking System") is unchanged. `min-h-5` keeps the layout from jumping while the label is empty.

- [ ] **Step 4: Mobile nav.** The top-bar text and `SheetTitle` both show `label || "Workload Tracker"`, with `truncate` on the top-bar `<p>` and `title={label}`. On mobile there's only one line, so it shows a neutral name while loading instead of going blank.

- [ ] **Step 5: Pre-sign-in.** In `supabase-setup-notice.tsx` and `(auth)/layout.tsx`, replace the two `<p>`s ("Grade 12" + small app name) with a single `<p className="text-sm font-semibold">{APP_NAME}</p>`. In `src/app/layout.tsx`, set `title: APP_NAME`. That file uses single quotes and tabs, so match them.

- [ ] **Step 6: Verify "Grade 12" is gone from the app**

Run: `grep -rn "Grade 12" src supabase/seed.sql supabase/migrations/0001_init.sql SUPABASE_SETUP.md`
Expected: matches only in `src/lib/labels.test.ts` (the bare-name test case).

- [ ] **Step 7: Typecheck, lint, tests**

Run: `npx tsc --noEmit` → no output. Run: `npm run lint` → no errors. Run: `npm test` → `# fail 0`.

- [ ] **Step 8: USER STEP — manual check**
  - Sign in as the demo student while they're in no section: the sidebar shows `Student`. As the adviser, assign them to Sampaguita, then sign in as the student again: the sidebar shows `Grade 7 · Sampaguita`.
  - The adviser's sidebar shows `Adviser Portal`.
  - Signed out, the sign-in page and the browser tab show `Workload & Stress Tracking System`.
  - Rename a section to `Sampaguita-Dela Cruz Section` and put the student in it. The student's sidebar and the mobile bar (narrow the window) truncate it with "…", and hovering shows the full text.

- [ ] **Step 9: Commit**

```bash
git add src/context/groups-context.tsx src/components/layout/ src/components/setup/supabase-setup-notice.tsx "src/app/(auth)/layout.tsx" src/app/layout.tsx
git commit -m "Show the student's grade or Adviser Portal in the header"
```

---

### Task 5: Profile page

**Files:**
- Modify: `src/app/(student)/profile/page.tsx:25-30, 196-203`

**Interfaces:**
- Consumes: `currentUserGroup` (Task 4); `formatSectionLabel`, `showsTrackField` (Task 1).
- Produces: nothing new.

- [ ] **Step 1:** Replace the `groups`/`students` lookup with `const { currentUserGroup } = useGroups();` and `gradeSection = currentUserGroup ? formatSectionLabel(currentUserGroup) : "Not assigned yet"`.

- [ ] **Step 2:** Render the Track / Strand field only when `showsTrackField(currentUserGroup?.gradeLevel)`. Leave the load/save of `form.track` as is, so a saved value is kept, just hidden.

- [ ] **Step 3: Typecheck, lint, tests, build**

Run: `npx tsc --noEmit` → no output. Run: `npm run lint` → no errors. Run: `npm test` → `# fail 0`. Run: `npm run build` → completes without errors.

- [ ] **Step 4: USER STEP — manual check.** For a student in a Grade 7 section, the profile shows `Grade 7 · Sampaguita` under the name and in "Grade & Section", with no Track / Strand field. Move them to a Grade 12 section: Track / Strand appears again with any previously saved value.

- [ ] **Step 5: Commit**

```bash
git add "src/app/(student)/profile/page.tsx"
git commit -m "Show formatted section and hide Track/Strand below Grade 11 on the profile"
```
