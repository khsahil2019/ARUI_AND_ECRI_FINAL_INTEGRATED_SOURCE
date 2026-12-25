# Developer delivery manifest

Give the developer:
1. `ARII_FINAL_DEVELOPMENT_BLUEPRINT.pdf` (print/read copy)
2. `ARII_FINAL_DEVELOPMENT_BLUEPRINT.docx` (editable copy)
3. `ARII_FINAL_DEVELOPMENT_BLUEPRINT.md` (machine-readable text)
4. `ARII_Main_Assessment_63Q_and_Evidence_v2.xlsx`
5. `ARII_P0-1_to_P0-11_Integrated_Master_v2.xlsx`
6. `ARII_Lifecycle_Code_Patch_and_Integration_Notes.zip`
7. The original source repository ZIP, but first remove `.env` files and rotate any credentials that may have been live.

The lifecycle patch adds durable database structures and service primitives. It is not a complete drop-in implementation of the UI, authenticated API, email-provider adapter, P0-9–P0-11 registry ingestion, report integration or full test suite. The blueprint lists those exact integration and release gates. Do not tell the developer that the whole platform is already fixed by applying this patch.
