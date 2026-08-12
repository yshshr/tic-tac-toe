const gameboard = (() => {
  const board = [];
  const rows = 3;
  const columns = 3;

  // 初始化
  for(let i = 0; i < rows; i++) {
    board[i] = [];
    for(let j = 0; j < columns; j ++) {
      board[i].push(Cell(i, j));
    }
  }
  // 落棋
  const move = (row, col, token) => {
    const cell = board[row][col];
    if(cell.getValue() === '') {
      cell.setValue(token);
    }
  }
  const prinboard = () => {
    const printableBoard = board.map((row) => {
      return row.map((cell) => cell.getValue())
    });
    console.log(printableBoard);
  }
  // 清理棋盘
  const clear = () => {
    for(let i = 0; i < rows; i++) {
      for(let j = 0; j < columns; j ++) {
        board[i][j].setValue('');
      }
    }
  }
  const getBoard = () => board;
  prinboard();

  return {move, prinboard, clear, getBoard};
})();

function Cell(rowIndex, colIndex) {
  let token = '';
  const row = rowIndex;
  const col = colIndex;

  const getValue = () => token;
  const setValue = (value) => {
    token = value;
  }
  const getIndexs = () => {
   return {row, col};
  }
  return {getValue, setValue, token, getIndexs};
}

function Player(playerName, playerToken) {
  let name = playerName;
  const token = playerToken;
  const getName = () => name;
  const setName = (playerName) => {
    name = playerName;
  }
  const getToken = () => token;

  return {getName, setName, getToken};
}

const game = (() => {
  const players = [Player('playerOne', 'X'), 
    Player('playerTwo', 'O')];

  let curPlayer = players[0];
  let winner;
  
  function switchPlayer() {
    curPlayer = (curPlayer === players[0] ? players[1] : players[0]);
    console.log(`轮到${curPlayer.getName()}走棋了`);
  }

  const playRound = (row, col) => {
    const board = gameboard.getBoard();
    const selectedCell = board[row][col];
    if(selectedCell.getValue() !== '') {
      return;
    }
    gameboard.move(row, col, curPlayer.getToken());

    // 判断当前对局情况
    let cellEmptyNum = 0;
    
    outer: for(let i = 0; i < board.length; i++) {
      for(let j = 0; j < board[i].length; j++) {
        const cell = board[i][j];
        if(cell.getValue() === '') {
          cellEmptyNum ++;
        }
        if(cell.getValue() !== curPlayer.getToken()) {
          continue;
        }
        //行检查
        if(j === 0) {
          for(let colcheck = 1; colcheck < board[i].length; colcheck ++) {
            if(board[i][colcheck].getValue() !== cell.getValue()) {
              break;
            } else if(colcheck ===  board[i].length - 1) {
              winner = curPlayer;
              break outer;
            }
          }
        }

        // 列检查
        if(i === 0) {
          for(let rowcheck = 1; rowcheck < board.length; rowcheck ++) {
            if(board[rowcheck][j].getValue() !== cell.getValue()) {
              break;
            }else if(rowcheck === board.length - 1) {
              winner = curPlayer;
              break outer;
            }
          }
        }

        // 对角检查
        if(i === 0 && j === 0) {
          for(let rowcolCheck = 1; rowcolCheck < board.length; rowcolCheck ++) {
            if(board[rowcolCheck][rowcolCheck].getValue() !== cell.getValue()) {
              break;
            }else if(rowcolCheck === board.length - 1) {
              winner = curPlayer;
              break outer;
            }
          }
        }
        if(i === 0 && j === board[i].length -1) {
          for(let rowcolCheck = 1; rowcolCheck < board.length; rowcolCheck ++) {
            if(board[rowcolCheck][j - rowcolCheck].getValue() !== cell.getValue()) {
              break;
            }else if(rowcolCheck === board.length - 1) {
              winner = curPlayer;
              break outer;
            }
          }
        }
      }
    }
    if(winner) {
      console.log(`获胜者是${winner.getName()}`);
    }else if(cellEmptyNum === 0) {
      winner = {result: 'tie'};
      console.log('平局!');
    }
    switchPlayer();
    gameboard.prinboard();
  }

  const getWinner = () => winner;

  const playAgain = () => {
    gameboard.clear();
    winner = null;
    curPlayer = players[0];
    console.log(`轮到${curPlayer.getName()}走棋了`);
    gameboard.prinboard();
  }

  const setPlayerName = (playerIndex, playerName) => {
    players[playerIndex].setName(playerName);
  }
  const getBoard = () => gameboard.getBoard();
  const getCurPlayer = () => curPlayer;

  console.log(`轮到${curPlayer.getName()}走棋了`);

  return {switchPlayer, playRound, getWinner, playAgain, setPlayerName, getBoard, getCurPlayer};
})();

const displayController = (() => {
  const boardDiv = document.querySelector('.board');
  const turnh1 = document.querySelector('.turn');
  const winnerDisplay = document.querySelector('.winner-display');
  const playAgainBtn = document.querySelector('.winner-display > button');
  const playerOne = document.querySelector('#playerOneName');
  const playerTwo = document.querySelector('#playerTwoName');

  function updateScreen() {
    boardDiv.innerHTML = '';
    const board = game.getBoard();
    board.forEach(row => {
      row.forEach(cell => {
        const btn = document.createElement('button');
        btn.textContent = cell.getValue();
        if(cell.getValue() === 'X') {
          btn.classList.add('player-movex');
        } else if(cell.getValue() === 'O') {
          btn.classList.add('player-moveo');
        }
        btn.setAttribute('data-row', cell.getIndexs().row);
        btn.setAttribute('data-col', cell.getIndexs().col);
        boardDiv.appendChild(btn);
      })
    });
    const curPlayer = game.getCurPlayer();
    turnh1.textContent = `轮到${curPlayer.getName()}走棋了`;
  }

  boardDiv.addEventListener('click', playerMoveHandler);
  function playerMoveHandler(e) {
    if(!e.target.dataset.row || !e.target.dataset.col) {
      return;
    }
    const rowIndex = e.target.dataset.row;
    const colIndex = e.target.dataset.col;
  
    game.playRound(rowIndex, colIndex);
    updateScreen();

    // 获取游戏赢家
    const winner = game.getWinner();
    if(winner) {
      let displayMsg;
      if(winner.result === 'tie') {
        displayMsg = '平局';
      } else {
        displayMsg = `赢家是${winner.getName()}!`;
      }
      const winnerh1 = document.createElement('h1');
      winnerh1.textContent = displayMsg;
      winnerDisplay.insertBefore(winnerh1, playAgainBtn);
      boardDiv.classList.add('disableBoard');
    }
  }

  playAgainBtn.addEventListener('click', playAgainHandler);
  function playAgainHandler() {
    game.playAgain();
    updateScreen();
    boardDiv.classList.remove('disableBoard');
    const playBtn = document.querySelector('.winner-display > button');
    playBtn.textContent = '重新开始';
    const resulth1 = document.querySelector('.winner-display > h1');
    if (resulth1) {
      winnerDisplay.removeChild(resulth1);
    }
  }

  playerOne.addEventListener('focusout', inputHandler);
  playerTwo.addEventListener('focusout', inputHandler);
  function inputHandler(e) {
    const input = e.target;
    game.setPlayerName(Number(input.dataset.playerIndex), input.value);
    updateScreen();
  }
  updateScreen();
})();