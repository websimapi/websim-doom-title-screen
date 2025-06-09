export let audioContext = null;
let currentSource = null;
const musicFiles = [
    '/Hellforge - Chainsaw Glory (Extended 1) - Sonauto.ogg',
    // Add more music files here if needed in the future
];
let currentTrackIndex = 0;

// Array to hold callbacks that need to run when audioContext is ready
const contextReadyCallbacks = [];

/**
 * Register a callback to be executed when the audioContext is initialized.
 * If context is already ready, the callback is executed immediately.
 * @param {function(AudioContext): void} callback - The function to call with the initialized AudioContext.
 */
export function onContextReady(callback) {
    if (audioContext && audioContext.state !== 'closed') {
        // If context is already created (though maybe suspended), call immediately
        console.log("onContextReady: AudioContext already exists and is not closed, calling callback.");
        callback(audioContext);
    } else {
        // Otherwise, queue the callback
        console.log("onContextReady: AudioContext not ready, queueing callback.");
        contextReadyCallbacks.push(callback);
    }
}

async function loadAndPlayTrack(index) {
    console.log(`loadAndPlayTrack: Attempting to load and play track index ${index}. Current context state: ${audioContext ? audioContext.state : 'null'}`);
    // audioContext is created in handleFirstInteraction before this is called
    if (!audioContext) {
         console.error("loadAndPlayTrack: AudioContext is null when trying to load and play track.");
         return;
    }

    // Ensure context is running, especially important after it might have been suspended
    if (audioContext.state === 'suspended') {
        console.log("loadAndPlayTrack: AudioContext is suspended, attempting to resume.");
        try {
            await audioContext.resume();
            console.log(`loadAndPlayTrack: AudioContext resumed. New state: ${audioContext.state}`);
        } catch (error) {
            console.error("loadAndPlayTrack: Failed to resume AudioContext", error);
            return; // Stop if resume fails
        }
    }

    if (audioContext.state !== 'running') {
         console.warn(`loadAndPlayTrack: Audio context is not running (${audioContext.state}). Cannot play sound.`);
         return; // Don't proceed if context isn't running
    }


    if (currentSource) {
        console.log("loadAndPlayTrack: Stopping and disconnecting previous source.");
        currentSource.stop();
        currentSource.disconnect();
        currentSource = null;
    }

    const trackUrl = musicFiles[index];
    console.log(`loadAndPlayTrack: Fetching track from ${trackUrl}`);
    try {
        const response = await fetch(trackUrl);
        if (!response.ok) {
            throw new Error(`Failed to load audio: ${response.status} ${response.statusText}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        console.log(`loadAndPlayTrack: Audio array buffer fetched (${arrayBuffer.byteLength} bytes). Decoding...`);
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
        console.log("loadAndPlayTrack: Audio data decoded successfully.");

        currentSource = audioContext.createBufferSource();
        currentSource.buffer = audioBuffer;

        // Create a gain node for potential volume control later
        const gainNode = audioContext.createGain();
        gainNode.connect(audioContext.destination);
        currentSource.connect(gainNode);
        console.log("loadAndPlayTrack: Source and gain node connected.");

        currentSource.onended = () => {
            console.log(`Track ${index} ended. Attempting to play next.`);
            // Play the next track (looping for now as there's only one)
            currentTrackIndex = (currentTrackIndex + 1) % musicFiles.length;
            loadAndPlayTrack(currentTrackIndex);
        };

        console.log("loadAndPlayTrack: Starting source playback.");
        currentSource.start(0); // Start playback immediately


    } catch (error) {
        console.error('loadAndPlayTrack: Error during audio loading or playing:', error);
    }
}

// Listen for the first click or keydown to start the music and resume audio context
async function handleFirstInteraction() {
    document.removeEventListener('click', handleFirstInteraction);
    document.removeEventListener('keydown', handleFirstInteraction);
    console.log("handleFirstInteraction: First interaction detected, initializing audio context.");

    // Create AudioContext on first interaction
    if (!audioContext) {
        try {
             audioContext = new (window.AudioContext || window.webkitAudioContext)();
             console.log(`handleFirstInteraction: AudioContext created. Initial state: ${audioContext.state}`);
        } catch (error) {
             console.error("handleFirstInteraction: Failed to create AudioContext", error);
             return; // Cannot proceed without context
        }
    }

    // Resume context if needed (it might be suspended initially or after inactivity)
    if (audioContext.state === 'suspended') {
        console.log("handleFirstInteraction: AudioContext is suspended, attempting to resume.");
        try {
            await audioContext.resume();
            console.log(`handleFirstInteraction: AudioContext resumed. New state: ${audioContext.state}`);
        } catch (error) {
             console.error("handleFirstInteraction: Failed to resume AudioContext", error);
             // Even if resume fails here, the loadAndPlayTrack will try again.
        }
    }

    // Once context is created and potentially resumed, run queued callbacks
    console.log(`handleFirstInteraction: Running ${contextReadyCallbacks.length} queued callbacks.`);
    while(contextReadyCallbacks.length > 0) {
        const callback = contextReadyCallbacks.shift();
        try {
            // Pass the initialized audioContext to the callback
            callback(audioContext);
        } catch (error) {
            console.error("handleFirstInteraction: Error in context ready callback:", error);
        }
    }

    // Start music playback if context is running or becomes running soon
     if (audioContext.state === 'running') {
         console.log("handleFirstInteraction: AudioContext is running, starting music playback.");
         loadAndPlayTrack(currentTrackIndex);
     } else {
         console.warn(`handleFirstInteraction: AudioContext state is ${audioContext.state}, not starting music playback immediately. loadAndPlayTrack will attempt to resume.`);
         // Still call loadAndPlayTrack, as it has resume logic
         loadAndPlayTrack(currentTrackIndex);
     }
}

// Add event listeners to trigger handleFirstInteraction
// Use passive: true if listener doesn't call preventDefault
document.addEventListener('click', handleFirstInteraction, { once: true });
document.addEventListener('keydown', handleFirstInteraction, { once: true });

console.log("music_player.js loaded. Waiting for first interaction to initialize AudioContext and start music...");