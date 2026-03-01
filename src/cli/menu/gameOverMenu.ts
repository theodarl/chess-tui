import inquirer from 'inquirer';
import chalk from 'chalk';
import { printLogo } from './logo.js';
import { rerender } from '../../helpers/index.js';

export async function showGameOverMenu(result: string): Promise<void> {
  rerender();
  printLogo();
  await inquirer.prompt([
    {
      type: 'input',
      name: 'continue',
      message: chalk.bold.cyan(`\n${result}\n\nPress Enter to continue...`)
    }
  ]);
}
