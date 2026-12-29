'use strict';
// Older browsers can still open the QR image directly.
const boardQR = document.getElementById('board-qr');
if (boardQR.showModal) {
  document.getElementById('show-board-qr').addEventListener('click', (event) => {
    boardQR.showModal();
    event.preventDefault();
  });
}
