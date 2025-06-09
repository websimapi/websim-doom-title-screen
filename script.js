// Basic script file - can be expanded later for interactions
import { audioContext, onContextReady } from './music_player.js';

console.log("DOOM title screen loaded!");

let buttonHoverBuffer = null;

// Function to load a sound effect buffer
// This function now REQUIRES an active AudioContext instance
async function loadSound(audioContext, url) {
    if (!audioContext || audioContext.state === 'closed') {
        console.error("Cannot load sound: AudioContext is not available or closed.");
        return null;
    }
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to load sound: ${response.statusText}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        // Use the provided audioContext to decode the data
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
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
        console.warn("Sound buffer not loaded.");
        return;
    }
     if (!audioContext || audioContext.state !== 'running') {
        // console.warn("Audio context not initialized or not running.");
        return; // Silently fail if context isn't ready to play sound
     }

    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    source.start(0);
}

// Add fire effect
function createFireParticles() {
    const container = document.getElementById('fireContainer');
    
    function createParticle() {
        const particle = document.createElement('div');
        particle.classList.add('fire-particle');
        
        // Randomize particle properties
        const size = Math.random() * 40 + 10; // 10-50px
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        
        // Randomize horizontal position
        particle.style.left = `${Math.random() * 100}%`;
        
        // Randomize animation delay and duration
        particle.style.animationDelay = `${Math.random() * 3}s`;
        particle.style.animationDuration = `${Math.random() * 2 + 2}s`; // 2-4s
        
        container.appendChild(particle);
        
        // Remove particle after animation
        setTimeout(() => {
            container.removeChild(particle);
        }, 3000);
    }
    
    // Create multiple particles
    function spawnParticles() {
        for (let i = 0; i < 10; i++) {
            createParticle();
        }
    }
    
    // Initial spawn and continuous spawning
    spawnParticles();
    setInterval(spawnParticles, 3000);
}

// Run fire effect when DOM is loaded
document.addEventListener('DOMContentLoaded', createFireParticles);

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
            button.addEventListener('mouseover', () => {
                // playSound itself checks if the context is running before playing
                playSound(buttonHoverBuffer);
            });
        });
        console.log("Button hover listeners attached.");
    });
});