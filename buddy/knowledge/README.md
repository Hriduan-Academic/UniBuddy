# Buddy Knowledge Vault

Knowledge Compiler-inspired system built for UniBuddy, following the Apache-2.0
pattern shown by GoogleCloudPlatform/knowledge-compiler: compile documents and
session learnings into a Markdown vault, read a small index first (about 500
tokens), then follow only relevant links instead of loading everything.

## Two safe uses, in order
1. **Developer memory now:** architecture decisions, contracts, bug fixes and
   session learnings, so coding work stops re-deriving context.
2. **Curated university knowledge later:** policies, course and deadline notes
   and FAQs, only after authenticated isolation tests pass.

## Hard rules
- Every note carries `universityId`; search without it throws. Cached or cited
  answers never cross universities.
- Approved, rights-cleared, non-private, fresh notes only. Expired notes are
  excluded and linted for refresh.
- Cite title, page and course, or say the answer is unknown.
- Buddy stays read-only: it searches and cites, never edits or deletes files.
- BM25 is lexical, not semantic. Bangla and meaning-based search need later
  multilingual embeddings, measured on recorded benchmark questions.
- Not a production brain yet: backend disabled, 35 authenticated isolation
  cases NOT TESTED, NO-GO for real users.
