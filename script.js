// Basic script file - can be expanded later for interactions
console.log("DOOM title screen loaded!");

// Button event Handlers
document.querySelectorAll('.button-container').addEventListener('click', (e) => {
    if (e.target.classList.contains('menu-button')) {
        e.target.style.backgroundColor = '#ff3300';
        setTimeout(() => {
            e.target.style.backgroundColor = '';
        }, 200);

        switch (e.target.innerText.trim()) {
            case 'Start Game': alert('DEMO: START GAME'); break;
            case 'Settings': alert('DEMO: SETTINGS...'); break;
            case 'QUIT?!': if (confirm('ARE YOU SURE YOU WANT TO QUIT???')) {
                alert('DEMO: GAME TITING.');
            }
        }
    }
});