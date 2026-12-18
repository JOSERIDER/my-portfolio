# 🎯 Documentation guidelines

## Structure

Each convention file follows this template.

```markdown
# 🎯 [Category]: [Title]

## 💡 Convention

[Summarize the convention in one or two sentences.]

## 🏆 Benefits

- [Benefit 1.]
- [Benefit 2.]
- [Benefit 3.]

## 👀 Examples

### ✅ Good: [Brief description of the good practice]

[Code block or description.]

### ❌ Bad: [Brief description of the bad practice]

[Code block or description.]

## 🧐 Real world examples

- [`Component/File Name`](./path/to/file.tsx).
- [`Another Component`](./path/to/another/file.ts).

## ☝️ Exceptional cases: When to not take into account this convention

[List of cases where exceptions are valid.]

### 🥽 Example of exceptional case

[Description of the exceptional case context.]

[Code block or description showing the valid exception.]

## 🔗 Related agreements

- [Related agreement title](./path-to-related-agreement.md).
- [Another related agreement](./path-to-another-agreement.md).
```

## Title and file name

Agents use filenames to decide which documents to load. Derive a descriptive kebab-case filename from the title. Both should express the convention itself. For example, use “Frontend and Backend Communication via Use Cases” and `frontend-backend-communication-via-use-cases.md`.

- “Use NOT NULL in fields” → `not-null-fields.md`.
- “Avoid premature abstractions” → `avoid-premature-abstractions.md`.
- “React hooks organization” → `react-hooks-organization.md`.

## Good and bad examples

- Use H4 subheadings only when a Good or Bad section contains multiple examples.
- Specify the appropriate language on each fenced code block.
- Keep snippets brief and omit code comments. Use the heading to describe the example and add prose only if the example needs context.

## Optional sections

- Omit Exceptional cases when there are no valid exceptions.
- Omit Real world examples when there are no examples in the project.
- Omit Related agreements when no other convention applies.

## Style

- Write documentation in English.
- Keep the text dense and concise.
- End each sentence and list item with a period.
- Reserve bold emphasis for part of a sentence.

## Reference example

The supplied reference is `docs/database/not-null-fields.md`. This repository includes a local example in [Share geometry and state within each scroll scene](share-geometry-and-state-within-each-scroll-scene.md).
