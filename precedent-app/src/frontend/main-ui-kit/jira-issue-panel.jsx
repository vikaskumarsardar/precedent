import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Box,
  EmptyState,
  Heading,
  Inline,
  Link,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  Text,
} from '@forge/react';
import { invoke } from '@forge/bridge';

/**
 * One precedent row.
 *
 * The design rule the whole product rests on: never show a claim without
 * showing how we know it. Every row carries its tier and its evidence, and the
 * outcome is stated plainly - including "never resolved", which is a real and
 * useful answer.
 */
const Precedent = ({ precedent }) => {
  const { key, summary, tier, evidence, outcome, linkEvidence, basis } = precedent;

  // fixHeld is deliberately three-valued. null means it was never resolved, so
  // there is nothing to say about whether a fix lasted - and we say that,
  // rather than defaulting to something reassuring.
  let outcomeText;
  let outcomeTone;
  if (outcome.fixHeld === false) {
    outcomeText = `fix did not hold - reopened ${outcome.timesReopened}x`;
    outcomeTone = 'removed';
  } else if (outcome.fixHeld === true) {
    outcomeText = 'fix held - never reopened';
    outcomeTone = 'success';
  } else {
    outcomeText = 'never resolved';
    outcomeTone = 'default';
  }

  // The audit trail: the recorded transitions this row's claim is read from.
  const onDay = (ts) => (ts ? String(ts).slice(0, 10) : null);
  const resolvedOn = onDay(outcome.firstResolvedAt);
  const reopenedOn = onDay(outcome.lastReopenedAt);
  let trail = null;
  if (resolvedOn && reopenedOn) {
    trail = `first resolved ${resolvedOn} · last reopened ${reopenedOn}`;
  } else if (resolvedOn) {
    trail = `first resolved ${resolvedOn}`;
  }

  return (
    <Box padding="space.100">
      <Stack space="space.050">
        <Inline space="space.100" alignBlock="center">
          <Link href={`/browse/${key}`} openNewTab={false}>
            {key}
          </Link>
          <Lozenge appearance={outcomeTone}>{outcomeText}</Lozenge>
        </Inline>
        {/*
          Link strength and outcome are stated SEPARATELY and never merged.
          A candidate found only by shared component, whose fix provably
          failed, has a measured outcome and an inferred link. One badge
          saying "measured" hid that, and hiding it is the exact failure this
          app exists to avoid.
        */}
        <Inline space="space.050" alignBlock="center">
          <Lozenge appearance={linkEvidence === 'measured' ? 'success' : 'default'}>
            {`link: ${linkEvidence || tier}`}
          </Lozenge>
          <Lozenge appearance={outcome.readable ? 'success' : 'default'}>
            {outcome.readable ? 'outcome: measured' : 'outcome: unreadable'}
          </Lozenge>
        </Inline>
        {basis ? <Text size="small">{basis}</Text> : null}
        {summary ? <Text>{summary}</Text> : null}
        <Text size="small">
          evidence: {evidence} · resolved {outcome.timesResolved ?? 0}x
        </Text>
        {/*
          The dates behind the claim, so "reopened" is checkable against the
          issue's own history rather than taken on trust. Dates only - we do NOT
          compute an interval between them, because on verified data the
          transitions within an issue can land minutes apart and an interval
          would read as a real elapsed time when it is not.
        */}
        {trail ? <Text size="small">{trail}</Text> : null}
      </Stack>
    </Box>
  );
};

const App = () => {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(null);

  useEffect(() => {
    invoke('getPrecedent')
      .then(setData)
      .catch((error) => setFailed(String(error)));
  }, []);

  if (failed) {
    return (
      <SectionMessage appearance="error" title="Could not load precedent">
        <Text>{failed}</Text>
      </SectionMessage>
    );
  }

  if (!data) return <Spinner label="Looking for precedent" />;

  if (data.error) {
    return (
      <SectionMessage appearance="warning" title="No issue context">
        <Text>{data.error}</Text>
      </SectionMessage>
    );
  }

  const measured = data.precedents.filter((p) => p.tier === 'measured');
  const inferred = data.precedents.filter((p) => p.tier === 'inferred');
  // Does ANY row in the top section rest on a recorded causal link? If not,
  // every row up there is promoted on its outcome alone, and the heading must
  // not say "measured" - the rows below it say "link: inferred".
  const anyMeasuredLink = (data.counts && data.counts.measuredLinks > 0) ||
    measured.some((p) => p.linkEvidence === 'measured');

  // Saying "nothing" is a feature, not a failure state. An empty answer is
  // more useful than a padded list of things that merely look similar.
  if (data.precedents.length === 0) {
    return (
      <EmptyState
        header="No precedent found"
        description="Nothing in this project's history links to or resembles this issue."
      />
    );
  }

  return (
    <Stack space="space.100">
      <SectionMessage
        appearance={measured.length > 0 ? 'information' : 'warning'}
        title={data.verdict}
      >
        <Text>
          {anyMeasuredLink
            ? 'Measured precedent comes from a human-made causal link, recorded by someone who worked the issue.'
            : measured.length > 0
              ? 'No one recorded a causal link to this issue. These are here on their own evidence: their fixes provably failed. Judge the relevance yourself.'
              : 'Nothing here is proven related. These issues only resemble this one.'}
        </Text>
      </SectionMessage>

      {measured.length > 0 ? (
        <Stack space="space.050">
          <Heading as="h4">
            {anyMeasuredLink ? 'Measured' : 'Fix provably failed — link inferred'}
          </Heading>
          {measured.map((p) => (
            <Precedent key={p.key} precedent={p} />
          ))}
        </Stack>
      ) : null}

      {inferred.length > 0 ? (
        <Stack space="space.050">
          <Heading as="h4">Inferred — resemblance only</Heading>
          {inferred.map((p) => (
            <Precedent key={p.key} precedent={p} />
          ))}
        </Stack>
      ) : null}
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
