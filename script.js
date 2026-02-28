let tiles = document.querySelectorAll('.tile')

//this function is for drawing the board onto the screen
function renderBoard(){

    for(let i = 0; i <= 3; i++){
        for(let j = 0; j <= 3; j++){
            let index = i * 4 + j;
            let tile = tiles[index];
            tile.textContent = board[i][j] === 0 ? "" : board[i][j];
            tile.className = board[i][j] === 0 ? "tile" : "tile tile-" + board[i][j];

            let shouldPop = toAnimate.some(pos => pos.i === i && pos.j === j);
            if(shouldPop){
                tile.classList.add('pop');
                setTimeout(() => tile.classList.remove('pop'), 150);
            }
        }
    }

    toAnimate = [];
    //update score
    updateScore();
}

//this function is used to reset the board and start new game
function newGame(){
    board = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
];

//spawn two rando tiles
spawnTile();
spawnTile();

//reset header text
document.querySelector('#header h1').textContent = "ISAIAH'S 2048 BOOTLEG";
document.querySelector('#header h1').style.animation = "";
document.querySelector('#header h1').style.color = "#fbf5ef";

score = 0;
gameover = false;
won = false;
stopInterval();
renderBoard();
}

//this function will spawn tiles into the board
function spawnTile(){
    let empties = new Array();
    //find all the empty slots in the board
    for(let i = 0; i <= 3; i++){
        for(let j = 0; j <= 3; j++){
            if(board[i][j] == 0){
                empties.push({i, j});
            }
        }
    }

    //choose a random slot in the empty
    let rand = Math.floor(Math.random() * empties.length);
    let choice = empties[rand];
    board[choice.i][choice.j] = Math.random() < 0.9 ? 2 : 4;
    toAnimate.push({i: choice.i, j: choice.j});
}

//this function will update score in html file
function updateScore(){
    document.querySelector('#score h2').textContent = "Score: " + score;
    if(score > best){
        best = score;
        document.querySelector('#best h2').textContent = "Best: " + best;
    }
}

//this function is going to check if the board has any empty tiles
//if not this will add onto the losing condition
function hasEmptyTile(){
    return board.some(row => row.some(val => val === 0));
}

//this function will add to the game over condition along with
//hasEmptyTile() to ensure the game has ended.
function hasPossibleMerge(){
    //this nested for loop checks for vertical neighbors
    for(let i = 0; i < 3; i++){
        for(let j = 0; j < 4; j++){
            if(board[i][j] == board[i+1][j]) return true;
        }
    }

    //this one checks for horizontal neighbors
    for(let i = 0; i < 4; i++){
        for(let j = 0; j < 3; j++){
            if(board[i][j] == board[i][j+1]) return true;
        }
    }

    //if there are no possible matches we return false
    return false;
}

//this function will check both hasEmpty and hasPossible
//if both return false game is now over
function checkLoss(){
    if (!(hasEmptyTile()) && !(hasPossibleMerge())){
        gameover = true;

        //alert player with header text
        document.querySelector('#header h1').textContent = "GAME OVER";
        document.querySelector('#header h1').style.color = "#c69fa5";
    }
}

//this function ensures that a change has occured on the board
//will return T or F so that swapTile can be called or not
function checkMove(copy, proposed){
    return JSON.stringify(copy) !== JSON.stringify(proposed);
}

//check to see if player has won the game
function checkWin(){
    if(check2048() && !won){
        won = true;
        document.querySelector('#header h1').textContent = "YOU WIN!";
        document.querySelector('#header h1').style.animation = "none";
        document.querySelector('#header h1').style.color = "#dfcd6d";

        intervalID = setInterval(() => {
            if(document.querySelector('#header h1').textContent === "YOU WIN!"){
                document.querySelector('#header h1').textContent = "GO FOR THE HIGHSCORE!";
                document.querySelector('#header h1').style.color = "#dfcd6d";
            }else{
                document.querySelector('#header h1').textContent = "YOU WIN!";
                document.querySelector('#header h1').style.color = "#dfcd6d";
            }
        }, 5000);
    }
}

//stop the header text from changing
function stopInterval(){
    clearInterval(intervalID);
}

//this function will check for a 2048 tile
function check2048(){
    return board.some(row => row.some(val => val === 2048));
}

function showModal(){
    let modal = document.querySelector('#modal');
    console.log("current display:", modal.style.display);
    if(modal.style.display === "flex"){
        modal.style.display = "none";
    } else {
        modal.style.display = "flex";
    }
}

//-----row sliding functions-------

//this function takes in a single row and returns the slid
//and merged result
function slideRow(row){
    let filtered = row.filter(val => val !== 0);
    for(let i = 1; i < filtered.length; i++){
            if(filtered[i] == filtered[i - 1] ){ //if prev. and curr elems. match, add them
                filtered[i - 1] = filtered[i] + filtered[i - 1];
                score += filtered[i - 1];
                filtered.splice(i, 1); //remove curr elem.
            } 
    }
    //pad remaining empty slots with 0
    while(filtered.length < 4){
        filtered.push(0);
    }

    //console.log(filtered); //DEBUG for rows
    return filtered;
}

function slideLeft(){
    const copy = board.map(row => [...row]);
    for(let i = 0; i < 4; i++){
        board[i] = slideRow(board[i]);
    }

    if(checkMove(copy, board)){
        spawnTile();
    }

    renderBoard();
    checkLoss();
    checkWin();
}

function slideRight(){
    const copy = board.map(row => [...row]);
    for(let i = 0; i < 4; i++){
        //the first reverse is for the actual row elements
        //the second reverse is to reverse the resulting row
        board[i] = slideRow([...board[i]].reverse()).reverse();
    }

    
    if(checkMove(copy, board)){
        spawnTile();
    }
    renderBoard();
    checkLoss();
    checkWin();
}

//this will transpose our matrix and return it
function transpose(original){
    let transposed = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
    ];
    
    for(let i = 0; i < 4; i++){
        for(let j = 0; j < 4; j++){
            transposed[j][i] = original[i][j];
        }
    }

    return transposed;
}

function slideUp(){
    const copy = board.map(row => [...row]);

    let trans = transpose(board);
    let formatted = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
    ];

    for(let i = 0; i < 4; i++){
        formatted[i] = slideRow(trans[i]);
    }

    board = transpose(formatted);

    
    if(checkMove(copy, board)){
        spawnTile();
    }
    renderBoard();
    checkLoss();
    checkWin();
}

function slideDown(){
    const copy = board.map(row => [...row]);
    let trans = transpose(board);
    let formatted = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
    ];

    for(let i = 0; i < 4; i++){
        formatted[i] = slideRow([...trans[i]].reverse()).reverse();
    }
    
    board = transpose(formatted);

    
    if(checkMove(copy, board)){
        spawnTile();
    }
    renderBoard();
    checkLoss();
    checkWin();
}

//--------- input function -------
document.addEventListener('keydown', function(event){
    console.log(event.key);
    event.preventDefault();
    if(gameover) return;
    switch(event.key){
        case "ArrowLeft":
            slideLeft();
            break;
        case "ArrowRight":
            slideRight();
            break;
        case "ArrowUp":
            slideUp();
            break;
        case "ArrowDown":
            slideDown();
            break;
    }
});

//--------- variables / data --------

//board data
let board = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
];

//other data
let intervalID = 0;
let toAnimate = [];

let modalShow = false;

//user data
let score = 0;
let best = 0;
let gameover = false;
let won = false;

//------- init ---------
newGame();
