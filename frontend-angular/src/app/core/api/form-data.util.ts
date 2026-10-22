export type JsonFormDataKey = 'json' | 'chart' | 'dashboard';

/**
 * Builds a FormData instance conforming to Flask backend multipart/form-data expectations.
 *
 * @param jsonKey The form key holding the stringified JSON payload ('json' | 'chart' | 'dashboard')
 * @param payload The JavaScript object/primitive to be serialized via JSON.stringify
 * @param file Optional File or Blob to append under 'file'
 * @param fileName Optional file name when appending a Blob/File
 * @param extraFields Optional record of additional string key-value pairs (e.g. sheet_name)
 */
export function buildJsonFormData(
  jsonKey: JsonFormDataKey,
  payload: unknown,
  file?: File | Blob,
  fileName?: string,
  extraFields?: Record<string, string>
): FormData {
  const formData = new FormData();
  formData.append(jsonKey, JSON.stringify(payload));

  if (file) {
    if (fileName) {
      formData.append('file', file, fileName);
    } else {
      formData.append('file', file);
    }
  }

  if (extraFields) {
    for (const [key, value] of Object.entries(extraFields)) {
      formData.append(key, value);
    }
  }

  return formData;
}
