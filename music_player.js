export let audioContext = null;
let currentSource = null;
const musicFiles = [
    '/Hellforge - Chainsaw Glory (Extended 1) - Sonauto.mp3', // Use the correct .mp3 extension
    // Add more music files here if needed in the future
];
let currentTrackIndex = 0;

// Array to hold callbacks that need to be run when audioContext is ready
const contextReadyCallbacks = [];

/**
 * Register a callback to be executed when the audioContext is initialized.
 * If context is already ready, the callback is executed immediately.
 * @param {function(AudioContext): void} callback - The function to call with the initialized AudioContext.
 */
export function onContextReady(callback) {
    if (audioContext && audioContext.state !== 'closed') {
        // If context is already created (though maybe suspended), call immediately
        // We don't need to wait for resume here, the callback itself should handle state.
        callback(audioContext);
    } else {
        // Otherwise, queue the callback
        contextReadyCallbacks.push(callback);
    }
}

async function loadAndPlayTrack(index) {
    // audioContext is created in handleFirstInteraction before this is called
    if (!audioContext) {
         console.error("AudioContext is not initialized when trying to load and play track.");
         return;
    }

    // Ensure context is running, especially important after it might have been suspended
    // This should be handled by the first interaction listener before calling startMusic,
    // but an extra check here doesn't hurt.
     if (audioContext.state === 'suspended') {
         await audioContext.resume();
     }

    if (currentSource) {
        currentSource.stop();
        currentSource.disconnect();
        currentSource = null;
    }

    const trackUrl = musicFiles[index];
    try {
        const response = await fetch(trackUrl);
        if (!response.ok) {
            throw new Error(`Failed to load audio: ${response.statusText}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

        currentSource = audioContext.createBufferSource();
        currentSource.buffer = audioBuffer;

        // Create a gain node for potential volume control later
        const gainNode = audioContext.createGain();
        gainNode.connect(audioContext.destination);
        currentSource.connect(gainNode);

        currentSource.onended = () => {
            console.log(`Track ${index} ended.`);
            // Play the next track (looping for now as there's only one)
            currentTrackIndex = (currentTrackIndex + 1) % musicFiles.length;
            loadAndPlayTrack(currentTrackIndex);
        };

        currentSource.start(0); // Start playback immediately
        console.log(`Playing track: ${trackUrl}`);

    } catch (error) {
        console.error('Error playing audio:', error);
    }
}

// Listen for the first click or keydown to start the music and resume audio context
async function handleFirstInteraction() {
    document.removeEventListener('click', handleFirstInteraction);
    document.removeEventListener('keydown', handleFirstInteraction);
    console.log("First interaction detected, initializing audio context.");

    // Create AudioContext on first interaction
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        console.log("AudioContext created.");
    }

    // Resume context if needed (it might be suspended initially or after inactivity)
    if (audioContext.state === 'suspended') {
        await audioContext.resume();
        console.log("AudioContext resumed.");
    }

    // Once context is created and potentially resumed, run queued callbacks
    // Process callbacks *after* the potential await audioContext.resume()
    while(contextReadyCallbacks.length > 0) {
        const callback = contextReadyCallbacks.shift();
        try {
            // Pass the now-initialized and resumed audioContext to the callbacks
            callback(audioContext);
        } catch (error) {
            console.error("Error in context ready callback:", error);
        }
    }

    // Removed the immediate call to loadAndPlayTrack(currentTrackIndex);
    // Music start is now explicitly handled by the onContextReady callback in script.js
}

// Add event listeners to trigger handleFirstInteraction
// Use { capture: true } to ensure this runs before other potential click listeners
document.addEventListener('click', handleFirstInteraction, { once: true, capture: true });
document.addEventListener('keydown', handleFirstInteraction, { once: true, capture: true });

// Add a function to start music specifically, callable once context is ready
export function startMusic() {
    // Check if context is ready before attempting to play
    if (audioContext && audioContext.state !== 'closed') {
         // No need for onContextReady call here, this function is designed
         // to *be* called *from* an onContextReady callback if needed,
         // or when context is known to be active.
        loadAndPlayTrack(currentTrackIndex);
    } else {
         console.warn("Attempted to start music before AudioContext was initialized/ready.");
         // Optionally queue it up, though the current design in script.js
         // already queues startMusic() via its own onContextReady.
         // onContextReady(() => loadAndPlayTrack(currentTrackIndex));
    }
}

console.log("Music player loaded. Waiting for first interaction...");