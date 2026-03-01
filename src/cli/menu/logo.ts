import chalk from 'chalk';

export function printLogo() {
  console.log(chalk.cyan.bold(`
  ╔═══════════════════════════════════════╗
  ║                                       ║
  ║     ♜ ♞ ♝ ♛ ♚ ♝ ♞ ♜                   ║
  ║     ♟ ♟ ♟ ♟ ♟ ♟ ♟ ♟                   ║
  ║                                       ║
  ║          CHESS TUI v1.0               ║
  ║                                       ║
  ║     ♙ ♙ ♙ ♙ ♙ ♙ ♙ ♙                   ║
  ║     ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖                   ║
  ║                                       ║
  ╚═══════════════════════════════════════╝
  `));
}
