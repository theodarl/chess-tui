import inquirer from 'inquirer';
import chalk from 'chalk';
import { printLogo } from './logo.js';
import { rerender } from '../../helpers/index.js';

export type DifficultyChoice = 'easy' | 'medium' | 'hard' | 'back';

export async function showDifficultyMenu(): Promise<DifficultyChoice | null> {
  rerender();
  printLogo();
  const { difficulty } = await inquirer.prompt([
    {
      type: 'list',
      name: 'difficulty',
      message: chalk.bold.cyan('╔══════════════════════════════╗\n║      SELECT DIFFICULTY       ║\n╠══════════════════════════════╣'),
      choices: [
        { name: '  Easy', value: 'easy' },
        { name: '  Medium', value: 'medium' },
        { name: '  Hard', value: 'hard' },
        new inquirer.Separator('══════════════════════════════'),
        { name: '  Back', value: 'back' }
      ],
      prefix: '║ ',
      suffix: ' ║'
    }
  ]);
  
  return difficulty;
}
