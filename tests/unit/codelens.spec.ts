import { describe, it, expect, vi } from 'vitest';
import * as ts from 'typescript';
import { tryGetVitestTestCase } from '../../src/codelens';

vi.mock('vscode', () => ({
    CodeLens: class CodeLens {
        constructor(public range: any, public command: any) {}
    },
    Range: class Range {
        constructor(public start: any, public end: any) {}
    },
    Position: class Position {
        constructor(public line: any, public character: any) {}
    },
    commands: {
        registerCommand: vi.fn()
    }
}));

/**
 * These tests verify the core AST (Abstract Syntax Tree) parsing logic of the extension.
 * The `tryGetVitestTestCase` function is responsible for analyzing the syntax tree of 
 * a user's TypeScript/JavaScript file to find `it()`, `test()`, or `describe()` blocks.
 * Testing this ensures the "Run" and "Debug" CodeLens buttons accurately appear above valid test cases.
 */
describe('tryGetVitestTestCase', () => {
    function parseCodeAndGetFirstCallExpression(code: string) {
        const sourceFile = ts.createSourceFile('test.ts', code, ts.ScriptTarget.Latest, true);
        let firstCallExpression: ts.CallExpression | undefined;

        function visitor(node: ts.Node) {
            if (!firstCallExpression && ts.isCallExpression(node)) {
                firstCallExpression = node;
            }
            if (!firstCallExpression) {
                ts.forEachChild(node, visitor);
            }
        }
        
        visitor(sourceFile);
        return { callExpression: firstCallExpression!, sourceFile };
    }

    it('should extract text case for "it"', () => {
        const code = `it('should do things', () => {});`;
        const { callExpression, sourceFile } = parseCodeAndGetFirstCallExpression(code);
        
        const testCase = tryGetVitestTestCase(ts, callExpression, sourceFile);
        expect(testCase).toBeDefined();
        expect(testCase?.text).toBe('should do things');
    });

    it('should extract text case for "test"', () => {
        const code = `test("another thing", async () => {});`;
        const { callExpression, sourceFile } = parseCodeAndGetFirstCallExpression(code);
        
        const testCase = tryGetVitestTestCase(ts, callExpression, sourceFile);
        expect(testCase).toBeDefined();
        expect(testCase?.text).toBe('another thing');
    });

    it('should extract text case for "describe"', () => {
        const code = `describe(\`test block\`, function() {});`;
        const { callExpression, sourceFile } = parseCodeAndGetFirstCallExpression(code);
        
        const testCase = tryGetVitestTestCase(ts, callExpression, sourceFile);
        expect(testCase).toBeDefined();
        expect(testCase?.text).toBe('test block');
    });

    it('should return undefined for non-test call expressions', () => {
        const code = `console.log('hello world');`;
        const { callExpression, sourceFile } = parseCodeAndGetFirstCallExpression(code);
        
        const testCase = tryGetVitestTestCase(ts, callExpression, sourceFile);
        expect(testCase).toBeUndefined();
    });

    it('should return undefined if there are insufficient arguments', () => {
        const code = `it('should do things');`; // Only 1 argument
        const { callExpression, sourceFile } = parseCodeAndGetFirstCallExpression(code);
        
        const testCase = tryGetVitestTestCase(ts, callExpression, sourceFile);
        expect(testCase).toBeUndefined();
    });

    it('should return undefined if the body is not a function', () => {
        const code = `it('should do things', 'not a function');`;
        const { callExpression, sourceFile } = parseCodeAndGetFirstCallExpression(code);
        
        const testCase = tryGetVitestTestCase(ts, callExpression, sourceFile);
        expect(testCase).toBeUndefined();
    });
});
