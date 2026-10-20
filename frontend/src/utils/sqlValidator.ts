// src/utils/sqlValidator.ts
import { Parser } from 'node-sql-parser';

const parser = new Parser();
const DANGEROUS_TYPES = ['delete', 'drop', 'insert', 'update'];

export function validateSQL(sql: string): {
  valid: boolean;
  error?: string;
  warning?: string;
} {
  try {
    const ast = parser.astify(sql);
    const nodes = Array.isArray(ast) ? ast : [ast];

    const dangerous = nodes
      .map((node) => node?.type?.toLowerCase())
      .filter((type) => DANGEROUS_TYPES.includes(type));

    if (dangerous.length > 0) {
      return {
        valid: false, // block execution
        warning: `⚠️ Dangerous operation detected: ${dangerous.join(', ').toUpperCase()} is not allowed.`,
      };
    }

    return { valid: true };
  } catch (error: any) {
    return {
      valid: false,
      error: error.message,
    };
  }
}