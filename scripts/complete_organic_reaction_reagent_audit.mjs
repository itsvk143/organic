#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve(process.cwd(), 'apps/server/.data');
const REACTIONS_DIR = path.join(DATA_DIR, 'reactions');
const REAGENTS_DIR = path.join(DATA_DIR, 'reagents');

function loadCollection(dir) {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'index.json');
  return files.map((file) => JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')));
}

function hasRawLatex(obj) {
  const text = JSON.stringify(obj);
  return /\\text\{|\\frac\{|\$\$|\\xrightarrow/.test(text);
}

function isMultiNodeDiagram(diag) {
  return Boolean(diag && Array.isArray(diag.nodes) && diag.nodes.length > 1);
}

function scoreReaction(r) {
  let score = 0;
  if (r.name && r.category) score += 5;
  if (r.syllabusMapping && (r.syllabusMapping.ncertChapter || r.syllabusMapping.ncertClass)) score += 10;
  if (r.reagents?.length > 0 && r.conditions?.length > 0) score += 10;
  if (r.products?.length > 0 && r.reactants?.length > 0) score += 10;
  if (r.mechanism?.summary && r.mechanism?.steps?.length >= 2) score += 15;
  else if (r.mechanism?.summary) score += 10;

  if (r.examples?.length >= 2) {
    const distinctProducts = new Set(r.examples.map((e) => e.expectedProduct?.trim().toLowerCase()));
    score += distinctProducts.size >= 2 ? 15 : 10;
  }
  if (r.importantObservations?.length > 0) score += 10;
  if ((r.exceptions?.length ?? 0) > 0 && (r.limitations?.length ?? 0) > 0) score += 10;
  else if ((r.exceptions?.length ?? 0) > 0 || (r.limitations?.length ?? 0) > 0) score += 6;

  const hasMultiStruct =
    isMultiNodeDiagram(r.structures?.reactantDiagram) &&
    isMultiNodeDiagram(r.structures?.productDiagram);
  if (hasMultiStruct) score += 10;
  else if (r.structures?.reactantDiagram && r.structures?.productDiagram) score += 5;

  if (r.sourceReferences?.length > 0 && r.verificationStatus === 'VERIFIED') score += 5;
  return score;
}

function scoreReagent(rg) {
  let score = 0;
  if (rg.name && rg.category && rg.formula) score += 5;
  if (rg.syllabusMapping && (rg.syllabusMapping.ncertChapter || rg.syllabusMapping.ncertClass)) score += 10;
  if (rg.reactionConditions?.length > 0 && rg.redoxProperty) score += 10;
  if (rg.transformations?.length >= 2 && rg.compatibleFunctionalGroups?.length > 0) score += 10;
  if (rg.mechanismSummary && rg.mechanismSummary.length >= 20) score += 15;

  if (rg.examples?.length >= 2) {
    const distinctProducts = new Set(rg.examples.map((e) => e.expectedProduct?.trim().toLowerCase()));
    score += distinctProducts.size >= 2 ? 15 : 10;
  }
  if (rg.selectivity?.chemoselectivity && rg.selectivity?.regioselectivity && rg.selectivity?.stereoselectivity) score += 10;
  if ((rg.exceptions?.length ?? 0) > 0) score += 10;
  if (rg.formula && rg.abbreviation) score += 5; // text formula only (no SVG diagram on reagents)
  if (rg.sourceReferences?.length > 0 && rg.verificationStatus === 'VERIFIED') score += 5;
  return score;
}

function main() {
  const reactions = loadCollection(REACTIONS_DIR);
  const reagents = loadCollection(REAGENTS_DIR);

  const rxnIds = new Set();
  const duplicateRxnIds = [];
  for (const r of reactions) {
    if (rxnIds.has(r.reactionId)) duplicateRxnIds.push(r.reactionId);
    rxnIds.add(r.reactionId);
  }

  const rgIds = new Set();
  const duplicateRgIds = [];
  for (const rg of reagents) {
    if (rgIds.has(rg.reagentId)) duplicateRgIds.push(rg.reagentId);
    rgIds.add(rg.reagentId);
  }

  const allItems = [...reactions, ...reagents];
  const neetCounts = { direct: 0, supporting: 0, advanced: 0, beyond: 0 };
  const jeeMainCounts = { direct: 0, supporting: 0, advanced: 0, beyond: 0 };
  const jeeAdvCounts = { direct: 0, supporting: 0, advanced: 0, beyond: 0 };
  const jeeAdvOnlyList = [];

  for (const item of allItems) {
    const s = item.syllabusMapping || {};
    if (s.neet && !s.isAdvancedEnrichment) neetCounts.direct++;
    else if (s.neet) neetCounts.supporting++;
    else neetCounts.beyond++;

    if (s.jeeMain && !s.isAdvancedEnrichment) jeeMainCounts.direct++;
    else if (s.jeeMain) jeeMainCounts.supporting++;
    else jeeMainCounts.beyond++;

    if (s.jeeAdvanced && s.isAdvancedEnrichment) jeeAdvCounts.advanced++;
    else if (s.jeeAdvanced) jeeAdvCounts.direct++;
    else jeeAdvCounts.beyond++;

    if (!s.neet && s.jeeAdvanced) {
      jeeAdvOnlyList.push({
        id: item.reactionId || item.reagentId,
        name: item.name,
        type: item.reactionId ? 'reaction' : 'reagent',
      });
    }
  }

  const rxnScores = reactions.map((r) => ({ id: r.reactionId, name: r.name, score: scoreReaction(r) }));
  const rgScores = reagents.map((rg) => ({ id: rg.reagentId, name: rg.name, score: scoreReagent(rg) }));

  const report = {
    generatedAt: new Date().toISOString(),
    inventory: {
      totalNamedReactions: reactions.length,
      totalNamedReagents: reagents.length,
      totalUniqueRecords: rxnIds.size + rgIds.size,
      duplicateReactions: duplicateRxnIds.length,
      duplicateReagents: duplicateRgIds.length,
      activeReactions: reactions.filter((r) => r.isPublished).length,
      activeReagents: reagents.filter((rg) => rg.isPublished).length,
    },
    syllabusAlignment: {
      neet: neetCounts,
      jeeMain: jeeMainCounts,
      jeeAdvanced: jeeAdvCounts,
      jeeAdvBeyondNeetCount: jeeAdvOnlyList.length,
    },
    examplesAudit: {
      reactionsUnder2Examples: reactions.filter((r) => (r.examples?.length ?? 0) < 2).length,
      reagentsUnder2Examples: reagents.filter((rg) => (rg.examples?.length ?? 0) < 2).length,
      reactionsAtLeast2Examples: reactions.filter((r) => (r.examples?.length ?? 0) >= 2).length,
      reagentsAtLeast2Examples: reagents.filter((rg) => (rg.examples?.length ?? 0) >= 2).length,
    },
    exceptionsAndMechanisms: {
      reactionsMissingExceptions: reactions.filter((r) => !r.exceptions || r.exceptions.length === 0).map((r) => r.reactionId),
      reagentsMissingExceptions: reagents.filter((rg) => !rg.exceptions || rg.exceptions.length === 0).map((rg) => rg.reagentId),
      reactionsSingleStepMechanism: reactions.filter((r) => (r.mechanism?.steps?.length ?? 0) < 2).map((r) => r.reactionId),
      reagentsWithoutExamSequence: reagents.filter((rg) => !rg.examSequence).length,
    },
    structuresAndLatex: {
      reactionsWithMultiNodeDiagrams: reactions.filter(
        (r) => isMultiNodeDiagram(r.structures?.reactantDiagram) && isMultiNodeDiagram(r.structures?.productDiagram)
      ).length,
      reactionsWithSingleNodePlaceholders: reactions.filter(
        (r) => !isMultiNodeDiagram(r.structures?.reactantDiagram) || !isMultiNodeDiagram(r.structures?.productDiagram)
      ).length,
      reactionsWithIntermediateDiagram: reactions.filter((r) => isMultiNodeDiagram(r.structures?.intermediateDiagram)).length,
      rawLatexMatches: allItems.filter((item) => hasRawLatex(item)).length,
    },
    completenessScores: {
      reactionsAvg: Number((rxnScores.reduce((s, x) => s + x.score, 0) / rxnScores.length).toFixed(1)),
      reagentsAvg: Number((rgScores.reduce((s, x) => s + x.score, 0) / rgScores.length).toFixed(1)),
      reactionsBelow85: rxnScores.filter((x) => x.score < 85),
      reagentsBelow85: rgScores.filter((x) => x.score < 85),
    },
  };

  console.log(JSON.stringify(report, null, 2));
}

main();
