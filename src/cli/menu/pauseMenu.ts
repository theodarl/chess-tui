import inquirer from 'inquirer';
import chalk from 'chalk';
import { printLogo } from './logo.js';
import { rerender } from '../../helpers/index.js';

export type PauseMenuChoice = 'continue' | 'restart' | 'newGame' | 'mainMenu' | 'quit';

export async function showPauseMenu(): Promise<PauseMenuChoice> {
  rerender();
  printLogo();
  const { choice } = await inquirer.prompt([
    {
      type: 'list',
      name: 'choice',
      message: chalk.bold.cyan('╔══════════════════════════════╗\n║         PAUSED              ║\n╠══════════════════════════════╣'),
      choices: [
        { name: '  Continue', value: 'continue' },
        { name: '  Restart Game', value: 'restart' },
        { name: '  New Game', value: 'newGame' },
        new inquirer.Separator('══════════════════════════════'),
        { name: '  Main Menu', value: 'mainMenu' },
        { name: '  Quit', value: 'quit' }
      ],
      prefix: '║ ',
      suffix: ' ║'
    }
  ]);
  
  return choice;
}
