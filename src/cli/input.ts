import readline from 'readline';
import inquirer from 'inquirer';
import chalk from 'chalk';
import { GameState, CursorPosition } from '../game/types.js';
import { getSquareFromCursor } from '../game/board.js';
import { getLegalMovesForSquare, getPieceAt } from '../game/game.js';
import { rerender } from '../helpers/index.js';
import { renderBoard } from '../game/board.js';

let rl: readline.Interface | null = null;
let currentGame: GameState | null = null;

export function setCurrentGame(game: GameState) {
  currentGame = game;
}

export async function getTypeInput(): Promise<string> {
  return new Promise((resolve) => {
    const input = process.stdin;
    
    input.setRawMode(true);
    input.resume();
    input.setEncoding('utf8');
    
    let buffer = '';
    let resolved = false;
    
    const cleanup = () => {
      if (resolved) return;
      resolved = true;
      input.setRawMode(false);
      input.pause();
      input.removeAllListeners('data');
    };
    
    const render = () => {
      rerender();
      if (currentGame) {
        renderBoard(currentGame.chess);
      }
      console.log(chalk.cyan('\nEnter your move (e.g., e4, e2e4):'));
      console.log(chalk.gray('Press ESC to pause, Enter to confirm'));
      console.log(chalk.yellow(`\n> ${buffer || '_'}`));
    };
    
    input.on('data', (key: string) => {
      if (key === '\x1b') {
        cleanup();
        resolve('');
        return;
      }
      
      if (key === '\r') {
        cleanup();
        resolve(buffer.trim());
        return;
      }
      
      if (key === '\x7f') {
        buffer = buffer.slice(0, -1);
        render();
        return;
      }
      
      if (key.length === 1) {
        buffer += key;
        render();
      }
    });
    
    render();
  });
}

export async function getArrowInput(game: GameState): Promise<string> {
  const cursor: CursorPosition = { file: 4, rank: 6 };
  let selectedSquare: string | undefined;
  let selectedPiece: string | null = null;
  let possibleMoves: string[] = [];
  
  return new Promise((resolve) => {
    const input = process.stdin;
    const output = process.stdout;
    
    input.setRawMode(true);
    input.resume();
    input.setEncoding('utf8');
    
    const cleanup = () => {
      input.setRawMode(false);
      input.pause();
      input.removeAllListeners('data');
    };
    
    const updateCursor = () => {
      const cursorSquare = getSquareFromCursor(cursor);
      const piece = getPieceAt(game, cursorSquare);
      
      rerender();
      renderBoardWithCursor(game, cursor, selectedSquare, possibleMoves);
      console.log(chalk.cyan('\nControls: Arrow keys to move, Enter to select, ESC to cancel'));
      if (selectedSquare) {
        console.log(chalk.yellow(`Selected: ${selectedSquare} (${piece})`));
      }
    };
    
    const renderBoardWithCursor = (game: GameState, cursor: CursorPosition, selected?: string, moves?: string[]) => {
      const { chess } = game;
      
      console.log(chalk.bold.cyan('\n  a b c d e f g h'));
      console.log(chalk.bold.cyan('  ┌─────────────────────┘'));
      
      const board = chess.board();
      const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
      const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];
      const PIECE_SYMBOLS: Record<string, string> = {
        'P': '♙', 'N': '♘', 'B': '♗', 'Q': '♕', 'K': '♔', 'R': '♖',
        'p': '♟', 'n': '♞', 'b': '♝', 'q': '♛', 'k': '♚', 'r': '♜'
      };
      
      for (let rank = 0; rank < 8; rank++) {
        let row = `${RANKS[rank]} │`;
        
        for (let file = 0; file < 8; file++) {
          const piece = board[rank][file];
          const squareColor = (file + rank) % 2 === 0 ? 'light' : 'dark';
          const square = `${FILES[file]}${RANKS[rank]}`;
          const isCursor = cursor.file === file && cursor.rank === rank;
          const isSelected = selected === square;
          const isPossible = moves?.includes(square);
          
          let cellContent = piece 
            ? PIECE_SYMBOLS[piece.color === 'w' ? piece.type.toUpperCase() : piece.type]
            : ' ';
          
          let bg = squareColor === 'light' ? '\x1b[47m' : '\x1b[100m';
          
          if (isSelected) bg = '\x1b[43m';
          else if (isPossible) bg = '\x1b[42m';
          else if (isCursor) bg = '\x1b[45m';
          
          const reset = '\x1b[0m';
          const textColor = piece ? (piece.color === 'w' ? '\x1b[37m' : '\x1b[30m') : '\x1b[37m';
          
          row += `${bg}${textColor} ${cellContent} ${reset}`;
        }
        
        row += chalk.bold.cyan(`│ ${RANKS[rank]}`);
        console.log(row);
      }
      
      console.log(chalk.bold.cyan('  a b c d e f g h'));
      
      const turn = chess.turn() === 'w' ? 'White' : 'Black';
      console.log(chalk.bold(`Turn: ${turn}`));
      
      if (chess.isCheck()) {
        console.log(chalk.red.bold('⚠ CHECK! ⚠'));
      }
    };
    
    input.on('data', (key: string) => {
      if (key === '\x1b') {
        cleanup();
        resolve('');
        return;
      }
      
      if (key === '\r') {
        const square = getSquareFromCursor(cursor);
        
        if (!selectedSquare) {
          selectedPiece = getPieceAt(game, square);
          
          if (selectedPiece) {
            selectedSquare = square;
            possibleMoves = getLegalMovesForSquare(game, square);
          }
        } else {
          const moveFrom = selectedSquare;
          const moveTo = square;
          
          const isPossibleMove = possibleMoves.includes(moveTo);
          
          if (isPossibleMove) {
            cleanup();
            resolve(`${moveFrom}${moveTo}`);
            return;
          }
          
          selectedPiece = getPieceAt(game, square);
          
          if (selectedPiece) {
            selectedSquare = square;
            possibleMoves = getLegalMovesForSquare(game, square);
          } else {
            selectedSquare = undefined;
            possibleMoves = [];
          }
        }
        
        updateCursor();
        return;
      }
      
      if (key === '\x1b[A') {
        cursor.rank = Math.max(0, cursor.rank - 1);
        updateCursor();
      } else if (key === '\x1b[B') {
        cursor.rank = Math.min(7, cursor.rank + 1);
        updateCursor();
      } else if (key === '\x1b[C') {
        cursor.file = Math.min(7, cursor.file + 1);
        updateCursor();
      } else if (key === '\x1b[D') {
        cursor.file = Math.max(0, cursor.file - 1);
        updateCursor();
      }
    });
    
    updateCursor();
  });
}

export async function getMoveInput(method: 'keyboard' | 'arrow', game: GameState): Promise<string> {
  if (method === 'arrow') {
    return getArrowInput(game);
  }
  return getTypeInput();
}
