import { validateTriageInput, isCriticalPriority } from '../src/utils/validation';
import { TriageInput } from '../src/types/triage';

describe('validateTriageInput', () => {
  const validInput: TriageInput = {
    patientName: 'Jane Doe',
    conditionDescription: 'Chest pain, diaphoretic',
    priorityLevel: 1,
    status: 'Pending',
  };

  it('returns no errors for valid input', () => {
    expect(validateTriageInput(validInput)).toEqual([]);
  });

  it('requires patient name', () => {
    const errors = validateTriageInput({ ...validInput, patientName: '  ' });
    expect(errors).toContain('Patient name is required.');
  });

  it('requires condition description', () => {
    const errors = validateTriageInput({ ...validInput, conditionDescription: '' });
    expect(errors).toContain('Condition description is required.');
  });

  it('requires priority level', () => {
    const errors = validateTriageInput({ ...validInput, priorityLevel: undefined });
    expect(errors).toContain('Priority level must be selected.');
  });

  it('rejects invalid priority level', () => {
    const errors = validateTriageInput({ ...validInput, priorityLevel: 9 as TriageInput['priorityLevel'] });
    expect(errors).toContain('Priority level must be between 1 and 5.');
  });

  it('requires status', () => {
    const errors = validateTriageInput({ ...validInput, status: undefined });
    expect(errors).toContain('Status must be selected.');
  });
});

describe('isCriticalPriority', () => {
  it('identifies priority 1 and 2 as critical', () => {
    expect(isCriticalPriority(1)).toBe(true);
    expect(isCriticalPriority(2)).toBe(true);
  });

  it('identifies priority 3-5 as non-critical', () => {
    expect(isCriticalPriority(3)).toBe(false);
    expect(isCriticalPriority(4)).toBe(false);
    expect(isCriticalPriority(5)).toBe(false);
  });
});
