import * as vscode from 'vscode';
import * as path from 'path';

export function buildVitestArgs(text: string) {
    return ['vitest', 'run', '-t', text];
}

export function buildCdArgs(path: string) {
    return ['cd', path];
}

export function runInTerminal(text: string, filename: string) {
    const casePath = path.dirname(filename);

    const reuseTerminal = vscode.workspace
        .getConfiguration()
        .get<boolean>('vitest-runner.commandLine.terminal.reuseTerminal', false);
    
    let terminal: vscode.Terminal;
    
    if (reuseTerminal) {
        const existingTerminal = vscode.window.terminals.find((t: vscode.Terminal) => t.name === 'Vitest Runner');
        if (!existingTerminal) {
            terminal = vscode.window.createTerminal('Vitest Runner');
        } else {
            terminal = existingTerminal;
            terminal.sendText('clear', true);
        }
    } else {
        terminal = vscode.window.createTerminal(`vitest - ${text}`);
    }

    const casePathStr = JSON.stringify(casePath);
    const caseNameStr = JSON.stringify(text);

    const cdArgs = buildCdArgs(casePathStr);
    terminal.sendText(cdArgs.join(' '), true);

    const vitestArgs = buildVitestArgs(caseNameStr);
    const npxArgs = ['pnpm', ...vitestArgs];
    terminal.sendText(npxArgs.join(' '), true);
    terminal.show();
}

export function buildDebugConfig(
    cwd: string,
    text: string
): vscode.DebugConfiguration {
    return {
        name: 'Debug vitest case',
        request: 'launch',
        runtimeArgs: buildVitestArgs(text),
        cwd,
        runtimeExecutable: 'pnpm',
        skipFiles: ['<node_internals>/**'],
        type: 'pwa-node',
        console: 'integratedTerminal',
        internalConsoleOptions: 'neverOpen'
    };
}

export function debugInTermial(text: string, filename: string) {
    const casePath = path.dirname(filename);
    const config = buildDebugConfig(casePath, text);
    vscode.debug.startDebugging(undefined, config);
}
