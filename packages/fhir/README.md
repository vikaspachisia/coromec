# @coromec/fhir

FHIR definitions kept as code and published to Medplum, never edited by hand on a server.

- `src/questionnaires/`: one `Questionnaire` per workflow step (S, 2–9), each with a canonical URL from
  `questionnaireUrl()` in `@coromec/core` and a `version`.
- Coming with the "Questionnaires as code" and "Study model" items: shared ValueSets and CodeSystems, seed resources
  (ResearchStudy, Groups), validation, and the publish script.
