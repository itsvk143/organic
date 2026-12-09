import { NAMED_REACTIONS, REAGENTS } from '@organic/chemistry-data';

function audit() {
  const unverifiedReactions = NAMED_REACTIONS.filter((r) => r.verificationStatus !== 'VERIFIED');
  const missingExamples = NAMED_REACTIONS.filter((r) => r.examples.length < 3);
  const unverifiedReagents = REAGENTS.filter((r) => r.verificationStatus !== 'VERIFIED');

  console.log('=== Database Chemistry Audit ===');
  console.log(`Total Named Reactions: ${NAMED_REACTIONS.length}`);
  console.log(`Unverified Reactions: ${unverifiedReactions.length}`);
  console.log(`Reactions with < 3 examples: ${missingExamples.length}`);
  console.log(`Total Reagents: ${REAGENTS.length}`);
  console.log(`Unverified Reagents: ${unverifiedReagents.length}`);

  if (unverifiedReactions.length > 0 || missingExamples.length > 0 || unverifiedReagents.length > 0) {
    process.exit(1);
  }
}

audit();
