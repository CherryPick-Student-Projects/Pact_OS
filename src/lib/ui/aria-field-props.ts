export interface FieldA11yConfig {
  fieldId: string;
  hasHelperText?: boolean;
  errorMessage?: string | null;
  required?: boolean;
  extraDescribedByIds?: readonly string[];
}

export interface BoundFieldAriaProps {
  id: string;
  'aria-invalid'?: true;
  'aria-required'?: true;
  'aria-describedby'?: string;
  helperId: string;
  errorId: string;
}

export function buildAccessibleFieldProps(
  config: FieldA11yConfig,
): BoundFieldAriaProps {
  const { fieldId, hasHelperText, errorMessage, required, extraDescribedByIds = [] } = config;
  if (!fieldId.trim()) {
    throw new RangeError('fieldId must not be blank');
  }

  const helperId = `${fieldId}-helper`;
  const errorId = `${fieldId}-error`;
  const props: BoundFieldAriaProps = { id: fieldId, helperId, errorId };
  const descriptionIds = new Set<string>();

  if (hasHelperText) {
    descriptionIds.add(helperId);
  }
  if (errorMessage?.trim()) {
    props['aria-invalid'] = true;
    descriptionIds.add(errorId);
  }
  if (required) {
    props['aria-required'] = true;
  }

  for (const id of extraDescribedByIds) {
    const descriptionId = id.trim();
    if (descriptionId && descriptionId !== helperId && descriptionId !== errorId) {
      descriptionIds.add(descriptionId);
    }
  }
  if (descriptionIds.size > 0) {
    props['aria-describedby'] = [...descriptionIds].join(' ');
  }

  return props;
}
