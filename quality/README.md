# Website verification and deployment readiness

The site is static and contains only public professional material and explicitly synthetic demonstrations. It is not published by the validation workflow. GitHub Pages requires separate owner approval and configuration.

## Verify

```sh
cd quality
npm ci --ignore-scripts
npm audit --audit-level=high
npx playwright install chromium
npm test
```

The test server binds to loopback only and emulates a GitHub project Pages prefix. Chromium checks each page at 320, 390, 768 and 1440 pixels; axe checks desktop light and mobile dark against WCAG automated rules. Tests cover local routing/anchors, metadata, one H1, unique IDs, image loading, keyboard skip navigation, project filters, horizontal overflow, errors and no outbound asset requests. Screenshots plus a JSON report are uploaded by the hosted workflow for inspection. Automated accessibility evidence does not establish full WCAG conformance. Manual visual review, real external links and the deployed origin remain separate.

## Deployment after approval

On GitHub Free a public repository can configure Pages to publish an approved branch's `/docs` folder. This PR creates no publishing workflow and changes no Pages setting. Confirm the approved branch is merged, all checks green, site path and profile/case-study links, then select the approved source in GitHub Settings → Pages. Verify the live URL, mobile/desktop rendering, and external destinations before linking it on public professional profiles. No custom domain or paid hosting is needed.
