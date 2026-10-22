import { describe, expect, it } from 'vitest';
import { buildJsonFormData } from './form-data.util';

describe('buildJsonFormData', () => {
  it('should serialize payload under the specified json key', () => {
    const payload = { name: 'Test Dataset', category_id: 2 };
    const formData = buildJsonFormData('json', payload);

    expect(formData.has('json')).toBe(true);
    expect(formData.get('json')).toBe(JSON.stringify(payload));
    expect(formData.has('file')).toBe(false);
  });

  it('should append chart payload with key "chart"', () => {
    const payload = { title: 'Bar Chart', dataset_id: 10 };
    const formData = buildJsonFormData('chart', payload);

    expect(formData.has('chart')).toBe(true);
    expect(formData.get('chart')).toBe(JSON.stringify(payload));
  });

  it('should append dashboard payload with key "dashboard"', () => {
    const payload = { title: 'Executive Overview', charts: [1, 2] };
    const formData = buildJsonFormData('dashboard', payload);

    expect(formData.has('dashboard')).toBe(true);
    expect(formData.get('dashboard')).toBe(JSON.stringify(payload));
  });

  it('should append file when provided without fileName', () => {
    const blob = new Blob(['sample,data\n1,2'], { type: 'text/csv' });
    const formData = buildJsonFormData('json', { file_name: 'test.csv' }, blob);

    expect(formData.has('file')).toBe(true);
    const filePart = formData.get('file');
    expect(filePart).toBeInstanceOf(Blob);
  });

  it('should append file with custom fileName when provided', () => {
    const blob = new Blob(['data'], { type: 'text/plain' });
    const formData = buildJsonFormData('json', {}, blob, 'custom_name.txt');

    expect(formData.has('file')).toBe(true);
    const filePart = formData.get('file');
    expect(filePart).toBeInstanceOf(Blob);
  });

  it('should append extra fields when provided', () => {
    const payload = { mapping_id: 5 };
    const extraFields = { sheet_name: 'Sheet1', mode: 'override' };
    const formData = buildJsonFormData('json', payload, undefined, undefined, extraFields);

    expect(formData.get('sheet_name')).toBe('Sheet1');
    expect(formData.get('mode')).toBe('override');
    expect(formData.get('json')).toBe(JSON.stringify(payload));
  });
});
