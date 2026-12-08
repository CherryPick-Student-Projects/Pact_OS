import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildAccessibleFieldProps } from '../src/lib/ui/aria-field-props';

describe('buildAccessibleFieldProps', () => {
  it('returns predictable IDs without adding unused ARIA attributes', () => {
    assert.deepEqual(buildAccessibleFieldProps({ fieldId: 'email' }), {
      id: 'email',
      helperId: 'email-helper',
      errorId: 'email-error',
    });
  });

  it('rejects empty field IDs and IDs with internal whitespace', () => {
    for (const fieldId of ['', ' \t', 'user email', 'user\temail']) {
      assert.throws(() => buildAccessibleFieldProps({ fieldId }), RangeError);
    }
  });

  it('links helper text and an error and marks the field required and invalid', () => {
    assert.deepEqual(buildAccessibleFieldProps({
      fieldId: ' email ',
      hasHelperText: true,
      errorMessage: ' Enter a valid email address ',
      required: true,
    }), {
      id: 'email',
      helperId: 'email-helper',
      errorId: 'email-error',
      'aria-invalid': true,
      'aria-required': true,
      'aria-describedby': 'email-helper email-error',
    });
  });

  it('omits blank errors and references to inactive helper or error text', () => {
    for (const errorMessage of ['', ' \t', null]) {
      const props = buildAccessibleFieldProps({
        fieldId: 'email',
        errorMessage,
        required: false,
        extraDescribedByIds: ['email-error', 'email-helper', ' '],
      });
      assert.equal('aria-invalid' in props, false);
      assert.equal('aria-required' in props, false);
      assert.equal('aria-describedby' in props, false);
    }
  });

  it('adds extra description IDs in order without duplicates', () => {
    const props = buildAccessibleFieldProps({
      fieldId: 'email',
      hasHelperText: true,
      errorMessage: 'Invalid email',
      extraDescribedByIds: ['email-helper', 'policy', ' policy ', 'email-error', 'format'],
    });
    assert.equal(props['aria-describedby'], 'email-helper email-error policy format');
  });
});
