import type { SyllabusMapping } from '@organic/shared-types';

interface ExamRelevanceBadgesProps {
  syllabusMapping?: SyllabusMapping;
  compact?: boolean;
}

export function ExamRelevanceBadges({ syllabusMapping, compact = false }: ExamRelevanceBadgesProps) {
  if (!syllabusMapping) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {syllabusMapping.neet && (
        <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
          NEET
        </span>
      )}
      {syllabusMapping.jeeMain && (
        <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-800">
          JEE Main
        </span>
      )}
      {syllabusMapping.jeeAdvanced && (
        <span className="rounded bg-purple-100 px-1.5 py-0.5 text-[10px] font-bold text-purple-800">
          {syllabusMapping.isAdvancedEnrichment ? 'JEE Adv+' : 'JEE Adv'}
        </span>
      )}
      {!compact && syllabusMapping.ncertChapter && (
        <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
          NCERT {syllabusMapping.ncertClass ? `Class ${syllabusMapping.ncertClass} • ` : ''}
          {syllabusMapping.ncertChapter}
        </span>
      )}
    </div>
  );
}
