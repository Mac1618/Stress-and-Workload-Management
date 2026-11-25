# Dynamic grade label — design

## Why

The target users changed from Grade 12 to Grade 7, and one adviser can handle
students from more than one grade. "Grade 12" is currently hard-coded in six
places. Labels should follow each student's real grade, so a future change of
target grade needs no code change.

## Goals

- Each section (group) has a grade, 7–12.
- A signed-in student sees their own grade and section in the app header.
- An adviser sees "Adviser Portal".
- Screens shown before sign-in show no grade.
- Senior-High-only fields stop showing for Junior High students.

## Non-goals

- Linking sections to a specific adviser, or limiting what an adviser sees.
  Every adviser still sees every student, as today.
- Filtering adviser pages by grade (the new field makes this possible later).
- Any change to workload or stress logic per grade.

## Anti-goal

Anything that would need a code edit the next time the target grade changes.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (chosen)** | Add a grade field to each section | Small migration + a grade dropdown on the Groups page; grade is set once per section and stays correct when students move |
| B | Parse the grade out of the section name | No DB change, but breaks on names like "G7 Rizal" or "7-Rizal" |
| C | Store grade on each student (unused `profiles.grade_section`) | Set per student, can disagree with their section |

Picked A: it's the only option that stays correct without anyone typing names
carefully.

## Design

### Data — new migration `0003_group_grade_level.sql`

- `groups.grade_level smallint` with `check (grade_level between 7 and 12)`.
  It can be empty in the database, so existing rows survive the migration (Claude's call).
- Fill it in for existing rows named `Grade N - X`: set `grade_level = N` and
  rename the section to `X` (so "Grade 12 - STEM" becomes grade 12, "STEM").
  Rows that don't match stay with an empty grade.
- Groups load ordered by grade, then name.
- Add the migration step to `SUPABASE_SETUP.md`.

### One label format, used everywhere a section is shown

A single helper turns a section into `Grade 7 · Sampaguita`, or just the
name if it has no grade. It's used on the profile page (two spots), the
Groups list, the Groups page card title, and the unassigned-students card.

### Header label (sidebar + mobile top bar + mobile menu title)

| Who | Top line |
|---|---|
| Student in a section | `Grade 7 · Sampaguita` |
| Student not in a section yet | `Student` |
| Adviser | `Adviser Portal` |

The second line stays "Workload & Stress Tracking System". While sections are
still loading, the top line shows nothing rather than flashing the wrong label
(Claude's call).

```
┌──────────────────────────────┐   ┌──────────────────────────────┐
│ 🎓 Grade 7 · Sampaguita      │   │ 🎓 Adviser Portal            │
│    Workload & Stress         │   │    Workload & Stress         │
│    Tracking System           │   │    Tracking System           │
└──────────────────────────────┘   └──────────────────────────────┘
        student sidebar                    adviser sidebar
```

### Before sign-in

The setup notice, sign-in/sign-up/pending layout, and browser tab title all
show "Workload & Stress Tracking System", with no grade.

### Groups page (adviser)

- Adding a section asks for a grade (dropdown 7–12, default 7) and a name.
- Editing a section can change both grade and name (exact UI left to the
  builder).

### Profile page (student)

- "Grade & Section" shows the formatted label.
- "Track / Strand" only appears when the student's section is Grade 11 or 12.
  Saved track values are kept, just hidden (Claude's call).

### Sample data

`seed.sql` sample sections become Grade 7: Sampaguita, Rizal, Mabini
(Claude's call — placeholder names, rename freely).

### Leftover text

Replace "Grade 12" in the `0001_init.sql` header comment. No other copy
mentions it.

## Left to the builder

Exact layout of the grade dropdown in the add/edit row, and how the header
reads the current student's section (auth + groups context are both
available in the sidebar).
