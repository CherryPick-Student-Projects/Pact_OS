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
  const normalizedFieldId = fieldId.trim();
  if (!normalizedFieldId || /\s/.test(normalizedFieldId)) {
    throw new RangeError('fieldId must be non-empty and contain no internal whitespace');
  }

  const helperId = `${normalizedFieldId}-helper`;
  const errorId = `${normalizedFieldId}-error`;
  const props: BoundFieldAriaProps = { id: normalizedFieldId, helperId, errorId };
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
