import { describe, it, expect } from 'vitest';
import { flatMap, getVscodeTypescriptPath } from '../../src/utils';

/**
 * Tests for standalone utility functions used to parse paths and manipulate data
 * structures safely throughout the extension.
 */
describe('utils', () => {
    describe('flatMap', () => {
        it('should map and flatten an array', () => {
            const arr = [1, 2, 3];
            const result = flatMap(arr, x => [x, x * 2]);
            expect(result).toEqual([1, 2, 2, 4, 3, 6]);
        });

        it('should handle map returning single items instead of arrays', () => {
            const arr = [1, 2, 3];
            const result = flatMap(arr, x => x * 2);
            expect(result).toEqual([2, 4, 6]);
        });

        it('should handle empty arrays', () => {
            expect(flatMap([], x => x)).toEqual([]);
        });
    });

    describe('getVscodeTypescriptPath', () => {
        it('should construct the correct typescript path based on the root', () => {
            const appRoot = '/my/fake/root';
            const expected = process.platform === 'win32' 
                ? '\\my\\fake\\root\\extensions\\node_modules\\typescript\\lib\\typescript.js'
                : '/my/fake/root/extensions/node_modules/typescript/lib/typescript.js';
            
            // Note: path.join uses OS-specific separators.
            const result = getVscodeTypescriptPath(appRoot);
            
            // Check endsWith since windows tests on CI might throw with absolute path expectations
            expect(result.replace(/\\/g, '/')).toBe('/my/fake/root/extensions/node_modules/typescript/lib/typescript.js');
        });
    });
});
