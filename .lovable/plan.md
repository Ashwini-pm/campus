Update the Class 12 stream options in the lead form.

## Change

In `src/components/LeadForm.tsx`, replace the current constant:

```
const CLASS_12_SUBJECTS = ["Arts", "Commerce", "Science", "Medical"];
```

with:

```
const CLASS_12_SUBJECTS = ["Arts", "Humanities", "Commerce", "PCM", "PCMB"];
```

Since `LeadForm` is the single component rendered by the hero mount and by `LeadFormModal` (brochure, prepkit, register), this one change updates the dropdown across every form on the page. The selected value continues to flow into `class12Stream` / `highestQualification` for `save-lead` and the Sunstone CRM push — no other code changes needed.

## Out of scope

No UI, styling, backend, or validation changes.