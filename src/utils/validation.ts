import {
  PRIORITY_LEVELS,
  TriageInput,
  TriageStatus,
  TRIAGE_STATUSES,
} from '../types/triage';

export function validateTriageInput(input: Partial<TriageInput>): string[] {
  const errors: string[] = [];

  if (!input.patientName?.trim()) {
    errors.push('Patient name is required.');
  }

  if (!input.conditionDescription?.trim()) {
    errors.push('Condition description is required.');
  }

  if (input.priorityLevel === undefined || input.priorityLevel === null) {
    errors.push('Priority level must be selected.');
  } else if (!PRIORITY_LEVELS.includes(input.priorityLevel)) {
    errors.push('Priority level must be between 1 and 5.');
  }

  if (!input.status) {
    errors.push('Status must be selected.');
  } else if (!TRIAGE_STATUSES.includes(input.status as TriageStatus)) {
    errors.push('Status must be Pending or In-Transit.');
  }

  return errors;
}

export function isCriticalPriority(priority: number | undefined): boolean {
  return priority === 1 || priority === 2;
}
