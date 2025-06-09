export let audioContext = null;
let currentSource = null;
const musicFiles = [
    '/Hellforge - Chainsaw Glory (Extended 1) - Sonauto.mp3',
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
            // Log the specific URL that failed
            throw new Error(`Failed to load audio from ${trackUrl}: ${response.statusText}`);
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
        // Use a safe constructor that checks for window.AudioContext
        try {
             audioContext = new (window.AudioContext || window.webkitAudioContext)();
             console.log("AudioContext created.");
        } catch (e) {
            console.error("Failed to create AudioContext:", e);
            // Handle cases where AudioContext is not supported or fails to create
            return; // Stop the process if context creation fails
        }

        // Once context is created and potentially resumed, run queued callbacks
        // This needs to happen after audioContext is definitely assigned
         if (audioContext) {
            while(contextReadyCallbacks.length > 0) {
                const callback = contextReadyCallbacks.shift();
                try {
                    callback(audioContext);
                } catch (error) {
                    console.error("Error in context ready callback:", error);
                }
            }
         }
    }

    // Resume context if needed (it might be suspended initially or after inactivity)
    // Only attempt resume if audioContext was successfully created
    if (audioContext && audioContext.state === 'suspended') {
        try {
            await audioContext.resume();
            console.log("AudioContext resumed.");
        } catch (e) {
             console.error("Failed to resume AudioContext:", e);
        }
    }

    // Start music playback - Moved this line to be called after context is ready and resumed
    // loadAndPlayTrack(currentTrackIndex); // This is now handled by the onContextReady callback in script.js
}

// Add event listeners to trigger handleFirstInteraction
// Use { capture: true } to ensure this runs before other potential click listeners
document.addEventListener('click', handleFirstInteraction, { once: true, capture: true });
document.addEventListener('keydown', handleFirstInteraction, { once: true, capture: true });

// Add a function to start music specifically, callable once context is ready
export function startMusic() {
    // Ensure this only attempts to start music if context is successfully created
    if (audioContext && audioContext.state !== 'closed') {
        loadAndPlayTrack(currentTrackIndex);
    } else {
        // If context isn't ready, queue the music start
        // This will be called once handleFirstInteraction creates the context
        onContextReady(() => loadAndPlayTrack(currentTrackIndex));
    }
}

console.log("Music player loaded. Waiting for first interaction...");