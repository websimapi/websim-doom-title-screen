// Basic script file - can be expanded later for interactions
// Import audioContext but primarily rely on the instance passed via onContextReady
import { onContextReady, startMusic } from './music_player.js';

console.log("DOOM title screen loaded!");

let buttonHoverBuffer = null;

// Function to load a sound effect buffer
// This function now REQUIRES an active AudioContext instance passed as an argument
async function loadSound(audioContextInstance, url) { // Added audioContextInstance parameter
    if (!audioContextInstance || audioContextInstance.state === 'closed') {
        console.error("Cannot load sound: AudioContext instance is not available or closed.");
        return null;
    }
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to load sound: ${response.statusText}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        // Use the provided audioContextInstance to decode the data
        const audioBuffer = await audioContextInstance.decodeAudioData(arrayBuffer);
        return audioBuffer;
    } catch (error) {
        console.error('Error loading sound:', error);
        return null;
    }
}

// Function to play a loaded sound buffer
// This function now REQUIRES an active AudioContext instance passed as an argument
function playSound(audioContextInstance, buffer) { // Added audioContextInstance parameter
    // Check if the buffer is loaded and audioContextInstance is available and running
    if (!buffer) {
        // console.warn("Sound buffer not loaded."); // Keep silent
        return;
    }
     if (!audioContextInstance || audioContextInstance.state !== 'running') {
        // console.warn("Audio context instance not initialized or not running."); // Keep silent
        return;
     }

    const source = audioContextInstance.createBufferSource(); // Use the provided instance
    source.buffer = buffer;
    source.connect(audioContextInstance.destination); // Use the provided instance
    source.start(0);
}

// Wait for the DOM to be fully loaded before trying to find buttons
document.addEventListener('DOMContentLoaded', () => {
    // Use the onContextReady callback from music_player.js to
    // load sound effects and attach listeners *after* the audio context is created and resumed.
    onContextReady(async (activeAudioContext) => {
        console.log("AudioContext is ready in script.js, loading sounds and starting music...");

        // Load the hover sound using the active context instance provided by onContextReady
        buttonHoverBuffer = await loadSound(activeAudioContext, '/button_hover.mp3');

        // Add hover listeners to buttons
        const buttons = document.querySelectorAll('.main-menu button');
        buttons.forEach(button => {
            button.addEventListener('mouseover', () => {
                // Pass the active AudioContext instance when playing the sound
                playSound(activeAudioContext, buttonHoverBuffer);
            });
        });
        console.log("Button hover listeners attached.");

        // Start music once context is ready.
        // This ensures music starts only after user interaction has enabled the context.
        startMusic(); // startMusic function internally checks audioContext state
    });
});