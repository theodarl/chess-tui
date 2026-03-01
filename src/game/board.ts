import { Chess } from 'chess.js';
import chalk from 'chalk';
import { BoardOptions, CursorPosition } from './types.js';
import { rerender } from '../helpers/index.js';

const PIECE_SYMBOLS: Record<string, string> = {
  'P': 'P', 'N': 'N', 'B': 'B', 'Q': 'Q', 'K': 'K', 'R': 'R',
  'p': 'p', 'n': 'n', 'b': 'b', 'q': 'q', 'k': 'k', 'r': 'r'
};

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

function isCursorPosition(cursor: CursorPosition | undefined, file: number, rank: number): boolean {
  if (!cursor) return false;
  return cursor.file === file && cursor.rank === rank;
}

export function getSquareFromCursor(cursor: CursorPosition): string {
  const file = FILES[cursor.file];
  const rank = RANKS[cursor.rank];
  return `${file}${rank}`;
}

export function renderBoard(chess: Chess, options: BoardOptions = {}): void {
  const { cursor } = options;
  const board = chess.board();
  
  rerender();
  
  console.log('\n  a b c d e f g h');
  console.log('  +-----------------+');
  
  for (let rank = 0; rank < 8; rank++) {
    let row = `${RANKS[rank]}|`;
    
    for (let file = 0; file < 8; file++) {
      const piece = board[rank][file];
      const isCursor = cursor && cursor.file === file && cursor.rank === rank;
      const squareColor = (file + rank) % 2 === 0 ? 'light' : 'dark';
      
      if (piece) {
        const symbol = piece.color === 'w' 
          ? piece.type.toUpperCase() 
          : piece.type.toLowerCase();
        const coloredSymbol = piece.color === 'w'
          ? chalk.yellow(symbol)
          : chalk.red(symbol);
        row += isCursor ? `[${coloredSymbol}]` : ` ${coloredSymbol} `;
      } else {
        const emptyChar = squareColor === 'light' ? '·' : ' ';
        row += isCursor ? `[${chalk.cyan(emptyChar)}]` : ` ${emptyChar} `;
      }
    }
    
    row += `|${RANKS[rank]}`;
    console.log(row);
  }
  
  console.log('  +-----------------+');
  console.log('  a b c d e f g h\n');
  
  const turn = chess.turn() === 'w' ? 'White' : 'Black';
  console.log(chalk.bold(`Turn: ${turn}`));
  
  if (chess.isCheck()) {
    console.log(chalk.red.bold('CHECK!'));
  }
}
