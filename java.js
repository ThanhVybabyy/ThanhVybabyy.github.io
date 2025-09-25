// Cài đặt trò chơi
const GRID_SIZE = 8;
const COLORS = ['red', 'green', 'blue', 'yellow', 'purple', 'orange'];
const board = [];
let score = 0;
let selectedBlock = null; // Khối đang được chọn (lưu chỉ mục)

const gameGrid = document.getElementById('game-grid');
const scoreDisplay = document.getElementById('score');

// Khởi tạo lưới trò chơi và đặt các khối màu ngẫu nhiên
function initializeBoard() {
    board.length = 0; // Xóa mảng cũ
    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            // Đảm bảo không có chuỗi 3+ ngay khi khởi tạo
            let color;
            do {
                color = COLORS[Math.floor(Math.random() * COLORS.length)];
            } while (
                (c >= 2 && board[r * GRID_SIZE + c - 1] === color && board[r * GRID_SIZE + c - 2] === color) ||
                (r >= 2 && board[(r - 1) * GRID_SIZE + c] === color && board[(r - 2) * GRID_SIZE + c] === color)
            );
            board.push(color);
        }
    }
}

// Vẽ lại lưới trò chơi trên giao diện
function drawBoard() {
    gameGrid.innerHTML = '';
    gameGrid.style.gridTemplateColumns = `repeat(${GRID_SIZE}, 40px)`;
    gameGrid.style.gridTemplateRows = `repeat(${GRID_SIZE}, 40px)`;

    board.forEach((color, index) => {
        const block = document.createElement('div');
        block.classList.add('block', color);
        block.dataset.index = index;
        block.addEventListener('click', () => handleBlockClick(index));
        gameGrid.appendChild(block);
    });

    scoreDisplay.textContent = score;
}

// Hàm xử lý khi nhấp vào một khối
function handleBlockClick(index) {
    if (selectedBlock === null) {
        // Chọn khối đầu tiên
        selectedBlock = index;
        document.querySelector(`.block[data-index="${index}"]`).classList.add('selected');
    } else {
        // Đã có khối đầu tiên, kiểm tra xem khối thứ hai có liền kề không
        const isAdjacent = checkAdjacent(selectedBlock, index);

        // Xóa hiệu ứng chọn khối đầu tiên
        document.querySelector(`.block[data-index="${selectedBlock}"]`).classList.remove('selected');

        if (isAdjacent) {
            // Thực hiện hoán đổi
            swapBlocks(selectedBlock, index);
            
            // Tìm và xóa chuỗi
            setTimeout(() => processMatches(), 300); // Đợi một chút để thấy hiệu ứng hoán đổi
        }
        
        // Đặt lại khối đã chọn
        selectedBlock = null;
    }
}

// Kiểm tra xem hai khối có liền kề nhau không
function checkAdjacent(idx1, idx2) {
    const r1 = Math.floor(idx1 / GRID_SIZE);
    const c1 = idx1 % GRID_SIZE;
    const r2 = Math.floor(idx2 / GRID_SIZE);
    const c2 = idx2 % GRID_SIZE;

    // Liền kề nếu cùng hàng và cách 1 cột, HOẶC cùng cột và cách 1 hàng
    return (r1 === r2 && Math.abs(c1 - c2) === 1) || (c1 === c2 && Math.abs(r1 - r2) === 1);
}

// Hoán đổi vị trí của hai khối trong mảng board
function swapBlocks(idx1, idx2) {
    [board[idx1], board[idx2]] = [board[idx2], board[idx1]];
    drawBoard();
}

// --- LOGIC XỬ LÝ CHUỖI ---

// Tìm và xóa các chuỗi 3+
function processMatches() {
    let matchedIndexes = findMatches();

    if (matchedIndexes.size > 0) {
        // Xóa các khối đã khớp
        clearMatches(matchedIndexes);
        
        // Cập nhật điểm
        score += matchedIndexes.size * 10;
        scoreDisplay.textContent = score;

        // Cho các khối rơi xuống (Gravity)
        setTimeout(() => applyGravity(), 300); 

        // Sau khi rơi, tiếp tục tìm kiếm các chuỗi mới (Cascading)
        setTimeout(() => processMatches(), 600); // Đợi rơi xong rồi kiểm tra lại
    } else {
        // Nếu không có chuỗi sau khi hoán đổi, hoán đổi lại (phải làm nếu là game Match-3)
        // (Để đơn giản, tôi bỏ qua bước tự động hoán đổi lại này)
    }
}

// Dò tìm tất cả các chuỗi 3+
function findMatches() {
    const matchedIndexes = new Set();

    // Dò theo hàng ngang
    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE - 2; c++) {
            const index = r * GRID_SIZE + c;
            const color = board[index];

            if (color === board[index + 1] && color === board[index + 2]) {
                // Tìm thấy chuỗi 3
                matchedIndexes.add(index);
                matchedIndexes.add(index + 1);
                matchedIndexes.add(index + 2);
                
                // Mở rộng chuỗi (4, 5,...)
                let next = index + 3;
                while (next < (r * GRID_SIZE + GRID_SIZE) && board[next] === color) {
                    matchedIndexes.add(next);
                    next++;
                }
            }
        }
    }

    // Dò theo cột dọc
    for (let c = 0; c < GRID_SIZE; c++) {
        for (let r = 0; r < GRID_SIZE - 2; r++) {
            const index = r * GRID_SIZE + c;
            const nextIndex = (r + 1) * GRID_SIZE + c;
            const nextNextIndex = (r + 2) * GRID_SIZE + c;
            const color = board[index];

            if (color === board[nextIndex] && color === board[nextNextIndex]) {
                // Tìm thấy chuỗi 3
                matchedIndexes.add(index);
                matchedIndexes.add(nextIndex);
                matchedIndexes.add(nextNextIndex);
                
                // Mở rộng chuỗi
                let nextR = r + 3;
                while (nextR < GRID_SIZE && board[nextR * GRID_SIZE + c] === color) {
                    matchedIndexes.add(nextR * GRID_SIZE + c);
                    nextR++;
                }
            }
        }
    }

    return matchedIndexes;
}

// Xóa các khối đã khớp (thay bằng 'empty' hoặc null)
function clearMatches(indexes) {
    indexes.forEach(index => {
        board[index] = null; // null đại diện cho ô trống
        // Thêm hiệu ứng xóa trên giao diện (ví dụ: làm mờ)
        const blockElement = document.querySelector(`.block[data-index="${index}"]`);
        if(blockElement) blockElement.style.opacity = '0';
    });
}

// Áp dụng trọng lực (làm các khối rơi xuống và tạo khối mới)
function applyGravity() {
    for (let c = 0; c < GRID_SIZE; c++) {
        let emptyCount = 0;
        // Đi từ dưới lên trên
        for (let r = GRID_SIZE - 1; r >= 0; r--) {
            const index = r * GRID_SIZE + c;
            if (board[index] === null) {
                emptyCount++; // Đếm số ô trống bên dưới
            } else if (emptyCount > 0) {
                // Di chuyển khối này xuống dưới 'emptyCount' ô
                const newIndex = (r + emptyCount) * GRID_SIZE + c;
                board[newIndex] = board[index];
                board[index] = null;
            }
        }

        // Lấp đầy các ô trống ở trên cùng bằng khối màu mới
        for (let i = 0; i < emptyCount; i++) {
            const topIndex = i * GRID_SIZE + c;
            board[topIndex] = COLORS[Math.floor(Math.random() * COLORS.length)];
        }
    }
    
    // Vẽ lại toàn bộ sau khi trọng lực đã được áp dụng
    drawBoard();
}

// Hàm khởi động trò chơi
function startGame() {
    score = 0;
    selectedBlock = null;
    initializeBoard();
    drawBoard();
    // Đảm bảo không có chuỗi ngay khi bắt đầu
    while(findMatches().size > 0) {
        applyGravity();
    }
}

// Khởi tạo trò chơi lần đầu
startGame();