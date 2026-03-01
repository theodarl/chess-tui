import chalk from 'chalk';
import inquirer from 'inquirer';
import { loadSettings } from './settings/settings.js';
import { showMainMenu, showDifficultyMenu, showPauseMenu, showGameOverMenu, showSettingsMenu, MainMenuChoice, PauseMenuChoice } from './cli/menu/index.js';
import { getMoveInput, setCurrentGame } from './cli/input.js';
import { createGame, makeMove, getLegalMoves, getBoardFEN, isGameOver, getGameStatus, undoMove, getBoardAscii } from './game/game.js';
import { renderBoard } from './game/board.js';
import { generateMove } from './ai/client.js';
import { GameState } from './game/types.js';
import { rerender } from './helpers/index.js';

async function main() {
  let running = true;
  
  while (running) {
    const settings = loadSettings();
    const choice = await showMainMenu();
    
    switch (choice) {
      case 'newGame':
        await playNewGame(settings);
        break;
      case 'settings':
        await showSettingsMenu();
        break;
      case 'quit':
        running = false;
        rerender();
        console.log(chalk.yellow('Thanks for playing!'));
        break;
    }
  }
}

async function playNewGame(settings: ReturnType<typeof loadSettings>) {
  const difficultyChoice = await showDifficultyMenu();
  
  if (difficultyChoice === 'back' || !difficultyChoice) {
    return;
  }
  
  const difficulty = difficultyChoice;
  const game = createGame();
  
  await playGame(game, difficulty, settings);
}

async function playGame(
  game: GameState, 
  difficulty: string, 
  settings: ReturnType<typeof loadSettings>
): Promise<void> {
  let gameRunning = true;
  
  while (gameRunning) {
    renderBoard(game.chess);
    
    if (isGameOver(game)) {
      const status = getGameStatus(game.chess);
      let result = '';
      
      if (status === 'checkmate') {
        const winner = game.chess.turn() === 'w' ? 'Black' : 'White';
        result = chalk.red(`Checkmate! ${winner} wins!`);
      } else if (status === 'draw') {
        result = chalk.yellow('Draw!');
      } else if (status === 'stalemate') {
        result = chalk.yellow('Stalemate!');
      }
      
      await showGameOverMenu(result);
      return;
    }
    
    const isAITurn = game.chess.turn() === 'b';
    
    if (isAITurn) {
      console.log(chalk.yellow('\nAI is thinking...'));
      
      try {
        const aiMove = await generateMove(
          getBoardFEN(game),
          getLegalMoves(game),
          difficulty
        );
        
        const result = makeMove(game, aiMove);
        
        if (!result.success) {
          console.log(chalk.red(`AI Error: ${result.error}`));
          console.log(chalk.yellow('Trying again...'));
          continue;
        }
        
        console.log(chalk.green(`AI played: ${aiMove}`));
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        rerender();
        renderBoard(game.chess);
        console.log(chalk.red(`\nAI Error: ${error instanceof Error ? error.message : 'Unknown error'}`));
        
        const { retry } = await inquirer.prompt([
          {
            type: 'confirm',
            name: 'retry',
            message: 'Try again?',
            default: true
          }
        ]);
        
        if (!retry) {
          return;
        }
      }
    } else {
      console.log(chalk.cyan('\nYour turn (White)'));
      console.log(chalk.gray('Press ESC to pause'));
      
      try {
        setCurrentGame(game);
        const move = await getMoveInput(settings.inputMethod, game);
        
        if (!move) {
          const pauseChoice = await showPauseMenu();
          
          switch (pauseChoice) {
            case 'continue':
              rerender();
              renderBoard(game.chess);
              continue;
            case 'restart':
              const newGame = createGame();
              await playGame(newGame, difficulty, settings);
              return;
            case 'newGame':
              return;
            case 'mainMenu':
              return;
            case 'quit':
              rerender();
              console.log(chalk.yellow('Thanks for playing!'));
              process.exit(0);
          }
        }
        
        const result = makeMove(game, move);
        
        if (!result.success) {
          console.log(chalk.red(`Invalid move: ${result.error}`));
          await new Promise(resolve => setTimeout(resolve, 1500));
        }
      } catch (error) {
        console.log(chalk.red(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`));
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
    }
  }
}

main().catch(error => {
  console.error(chalk.red('Fatal error:'), error);
  process.exit(1);
});
