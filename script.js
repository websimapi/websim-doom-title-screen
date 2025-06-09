// Basic script file - can be expanded later for interactions
console.log("DOOM title screen loaded!");

let buttonHoverBuffer = null;

// Function to load a sound effect
async function loadSound(url) {
    if (!audioContext) {
        // Ensure audio context exists (should be created by music_player on first interaction)
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to load sound: ${response.statusText}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
        return audioBuffer;
    } catch (error) {
        console.error('Error loading sound:', error);
        return null;
    }
}

// Function to play a loaded sound buffer
function playSound(buffer) {
    if (!buffer || !audioContext) {
        console.warn("Sound buffer not loaded or audio context not initialized.");
        return;
    }
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    source.start(0);
}

// Load the hover sound when the script loads
document.addEventListener('DOMContentLoaded', async () => {
    // Wait for a moment or check if audioContext is available if needed,
    // but loading the buffer can happen anytime. Playing requires context.
    buttonHoverBuffer = await loadSound('/button_hover.mp3');

    // Add hover listeners to buttons
    const buttons = document.querySelectorAll('.main-menu button');
    buttons.forEach(button => {
        button.addEventListener('mouseover', () => {
            // Check if audioContext is active before playing
            if (audioContext && audioContext.state === 'running') {
                 playSound(buttonHoverBuffer);
            } else {
                // If context isn't running (e.g., before first click),
                // the music_player's handleFirstClick will resume it.
                // We might need to trigger the first click handling here
                // if hover should *also* start the context, but the prompt
                // implies hover sound plays *after* music starts.
                // Let's assume music starts on *any* first interaction.
                // If context isn't running, playSound will just warn and do nothing.
                 playSound(buttonHoverBuffer); // Still attempt, playSound checks context state
            }
        });
    });
});