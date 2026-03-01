import inquirer from 'inquirer';
import chalk from 'chalk';
import { printLogo } from './logo.js';
import { rerender } from '../../helpers/index.js';

export type MainMenuChoice = 'newGame' | 'settings' | 'quit';

export async function showMainMenu(): Promise<MainMenuChoice> {
  rerender();
  printLogo();
  const { choice } = await inquirer.prompt([
    {
      type: 'list',
      name: 'choice',
      message: chalk.bold.cyan('╔══════════════════════════════╗\n║      CHESS TUI v1.0          ║\n╠══════════════════════════════╣'),
      choices: [
        { name: '  New Game', value: 'newGame' },
        { name: '  Settings', value: 'settings' },
        { name: '  Quit', value: 'quit' }
      ],
      prefix: '║ ',
      suffix: ' ║',
      transformer: (input: string) => input
    }
  ]);
  
  return choice;
}
