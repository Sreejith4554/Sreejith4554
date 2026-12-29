# Enterprise Digital Delivery Portfolio

This is the actual cross-repository delivery control plan and a mapping for the intended GitHub Projects board. [Current delivery tracker](https://github.com/Sreejith4554/Sreejith4554/issues/2) is live. A native Projects workspace has not yet been created; its management UI requires account verification. Do not describe this Markdown register as a deployed Projects board.

## Workstreams and evidence

| Workstream | Work item | Recorded status | Acceptance or dependency |
| --- | --- | --- | --- |
| Branding | [Profile PR #1](https://github.com/Sreejith4554/Sreejith4554/pull/1) | Review | Verify profile rendering, links and navigation; owner approval |
| Stabilisation | [Fraud PR #25](https://github.com/Sreejith4554/fraud-detection-analytics-platform/pull/25) / [dependency issue #26](https://github.com/Sreejith4554/fraud-detection-analytics-platform/issues/26) | Blocked | Reproducibly install patched Pillow; pass all CI including dataset restoration |
| Repository delivery | [PMO PR #4](https://github.com/Sreejith4554/pmo-portfolio-command-center/pull/4) | Review | Dependency audit, Python and browser CI passed on reviewed commit |
| Security governance | [PMO issue #5](https://github.com/Sreejith4554/pmo-portfolio-command-center/issues/5) / [PR #6](https://github.com/Sreejith4554/pmo-portfolio-command-center/pull/6) | Review | Independent assessment module CI; PR depends on PMO base PR #4 |
| Integration | [EDI PR #1](https://github.com/Sreejith4554/enterprise-edi-integration-delivery/pull/1) | Review | Compose / integration evidence; preserve existing licence status |
| Automation | [n8n PR #1](https://github.com/Sreejith4554/n8n-project-delivery-automation/pull/1) | Review | Existing service workflow checks; live n8n integration unverified |
| Business intelligence | [KPI PR #3](https://github.com/Sreejith4554/operational-kpi-delivery-analytics/pull/3) | Review | Shared metrics and offline browser demo; Power BI and live Streamlit remain outside verified scope |
| Process design | [BPMN PR #2](https://github.com/Sreejith4554/bpmn-process-redesign-guide/pull/2) | Review | Complete, reproducible diagram export and structural tests |
| Website | [Website PR #3](https://github.com/Sreejith4554/Sreejith4554/pull/3) | Review | Browser and accessibility evidence; owner publication approval |

## Native Projects configuration (planned)

When authorised UI access is available, create a private user-level project titled Enterprise Digital Delivery Portfolio and add existing issues/PRs; avoid duplicate draft items. Use native Status, Assignees, Repository, Milestone and Iteration/date features plus custom fields:

- Workstream: Discovery, Stabilisation, Branding, Repository delivery, Governance, Modernisation, Website, QA.
- Priority: P0 blocker, P1 core work, P2 improvement, P3 future.
- Risk: Low, Medium, High, Critical.
- Business value: reliability, security, recruiter communication, usability, governance.
- Effort: Small, Medium, Large.
- Target date and release: leave blank until agreed or evidenced.
- Dependencies and acceptance criteria remain linked issue/PR references rather than speculative dates.

Views: executive portfolio table by workstream, Kanban by Status, roadmap for dated items, backlog by priority, release plan, blocked risks, dependency view, quality assurance and benefits evidence view. Only create supported views. Record real verification data and use the issue tracker for rationale.

## Review and release gate

1. Link actual issue/PR and branch.
2. Run appropriate tests, audit and documentation checks. Report incomplete manual checks separately.
3. Review public claims and confidential data.
4. Obtain owner approval before substantial merges, licence/visibility changes or website publication.
5. Verify the default-branch workflow and actual live URL after approved publication.
6. Close issues only when their acceptance criteria have been genuinely met.

The issue intake form supports all defined categories. Proposed Dependabot settings group action updates and bound scheduled PR volume. They take effect only after the relevant file is merged to the default branch and account eligibility is confirmed; no paid services are proposed.
