# Terms of service — Precedent

_Last updated: 18 December 2026_

## What this is

Precedent is a free, open-source Atlassian Forge app, built as an entry to
Atlassian **Codegeist 2026**. The source is public at
<https://github.com/vikaskumarsardar/precedent> and is licensed under the
[Apache License 2.0](LICENSE).

By installing or using the app, you agree to these terms.

## Cost

The app is **free**. There is no licence, no subscription, and no paid tier. It
calls no billed Atlassian API — in particular, it does not use the Forge LLM
APIs.

## No warranty

The app is provided **"as is", without warranty of any kind**, express or
implied, including but not limited to the warranties of merchantability,
fitness for a particular purpose and non-infringement. This mirrors sections 7
and 8 of the Apache License 2.0, which govern in full.

## It is a decision aid, not a decision

Precedent reports what it can read from your Jira issue history. It labels every
answer as **measured** (read from a causal issue link or a recorded reopen) or
**inferred** (resemblance only, from a shared component or label).

Those labels are the product, and they mean what they say. Treat an **inferred**
result as a hint and nothing more. Even a **measured** result describes what
happened before; it does not predict what will happen next.

**Do not rely on this app as the sole basis for an operational, security, or
incident-response decision.** Verify against the issues themselves — the app
shows you the issue keys and dates precisely so you can.

## Accuracy depends on your data

The app computes from your Jira changelog. If your workflows do not record
resolution or status transitions, or if issues are not linked, the app will
correctly report that it found nothing. An empty answer means the evidence is
absent, not that no precedent exists in reality.

## Availability

There is no service level agreement, no support commitment, and no guarantee of
continued availability or maintenance. The app may be changed or withdrawn at
any time.

## Limitation of liability

To the maximum extent permitted by law, the author is not liable for any
damages arising from the use of this app, including loss of data, loss of
profits, or any incidental or consequential damages — whether or not the author
was advised of the possibility.

## Your responsibilities

You are responsible for deciding whether to install the app on your site, for
the Atlassian permissions you grant it, and for how your team acts on what it
reports. Install it only if you are authorised to install apps on that site.

## Privacy

See [PRIVACY.md](PRIVACY.md). In short: the app stores nothing, sends nothing
outside Atlassian, and the author receives no data from your site.

## Atlassian's terms also apply

Your use of Jira and of the Forge platform remains governed by your agreement
with Atlassian. Nothing here overrides it.

## Contact

<https://github.com/vikaskumarsardar/precedent/issues>
