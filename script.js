// Basic script file - can be expanded later for interactions
import { audioContext, onContextReady } from './music_player.js';

console.log("DOOM title screen loaded!");

let buttonHoverBuffer = null;
// Define an array to hold loaded sound effect buffers
const soundBuffers = {};

// Function to load a sound effect buffer
// This function now REQUIRES an active AudioContext instance
async function loadSound(audioContext, url) {
    if (!audioContext || audioContext.state === 'closed') {
        console.error("Cannot load sound: AudioContext is not available or closed.");
        return null;
    }
    // Check if buffer is already loaded
    if (soundBuffers[url]) {
        return soundBuffers[url];
    }

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to load sound: ${response.statusText}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        // Use the provided audioContext to decode the data
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
        // Store the loaded buffer
        soundBuffers[url] = audioBuffer;
        return audioBuffer;
    } catch (error) {
        console.error('Error loading sound:', error);
        return null;
    }
}

// Function to play a loaded sound buffer
function playSound(buffer) {
    // Check if the buffer is loaded and audioContext is available and running
    if (!buffer) {
        // console.warn("Sound buffer not loaded."); // Keep this silent during hover if context isn't ready
        return;
    }
     if (!audioContext || audioContext.state !== 'running') {
        // console.warn("Audio context not initialized or not running."); // Keep this silent during hover
        return; // Silently fail if context isn't ready to play sound
     }

    // Create a new source node for each playback
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination); // Connect directly to destination for now
    source.start(0); // Play from the beginning
}

// Wait for the DOM to be fully loaded before trying to find buttons
document.addEventListener('DOMContentLoaded', () => {
    // Use the onContextReady callback from music_player.js to
    // load sound effects and attach listeners *after* the audio context is created.
    onContextReady(async (activeAudioContext) => {
        console.log("AudioContext is ready in script.js, loading sounds...");
        // Load the hover sound using the active context instance
        buttonHoverBuffer = await loadSound(activeAudioContext, '/button_hover.mp3');

        // Add hover listeners to buttons
        const buttons = document.querySelectorAll('.main-menu button');
        buttons.forEach(button => {
            button.addEventListener('mouseenter', () => { // Changed to mouseenter for single trigger
                // playSound itself checks if the context is running before playing
                playSound(buttonHoverBuffer);
            });
             // Optional: Add click sound later if needed
            // button.addEventListener('click', () => {
            //     playSound(buttonClickBuffer); // Assuming buttonClickBuffer is loaded
            // });
        });
        console.log("Button hover listeners attached.");
    });
});