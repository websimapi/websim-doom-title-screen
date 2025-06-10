// Script to dynamically animate the SVG fire distortion filter

document.addEventListener('DOMContentLoaded', () => {
    const turbulence = document.querySelector('#fire-distortion feTurbulence');
    if (!turbulence) {
        console.error("feTurbulence element with id 'fire-distortion' not found!");
        return;
    }

    let startTime = performance.now();
    // Define base frequencies (matching the initial SVG attribute)
    const baseFrequencyX = 0.05;
    const baseFrequencyY = 0.6;
    const speed = 0.0001; // How fast the frequency changes over time
    const frequencyAmplitudeX = 0.005; // Amplitude of frequency variation for X
    const frequencyAmplitudeY = 0.008; // Amplitude of frequency variation for Y (slightly more dynamic)

    // Optional: Animate the scale of the displacement map
    // const displacementMap = document.querySelector('#fire-distortion feDisplacementMap');
    // const baseScale = 50; // Matching the initial SVG attribute
    // const scaleSpeed = 0.00005;
    // const scaleAmplitude = 10;


    function animateFireFilter(currentTime) {
        const elapsedTime = currentTime - startTime;

        // Animate baseFrequency slightly over time using sine/cosine waves
        // This makes the noise pattern evolve
        const currentFreqX = baseFrequencyX + Math.sin(elapsedTime * speed) * frequencyAmplitudeX;
        const currentFreqY = baseFrequencyY + Math.cos(elapsedTime * speed * 0.8) * frequencyAmplitudeY; // Slightly different speed/phase for Y

        turbulence.setAttribute('baseFrequency', `${currentFreqX} ${currentFreqY}`);

        // Optional: Animate scale
        // const currentScale = baseScale + Math.sin(elapsedTime * scaleSpeed) * scaleAmplitude;
        // displacementMap.setAttribute('scale', currentScale);


        requestAnimationFrame(animateFireFilter);
    }

    console.log("Starting fire filter animation...");
    // Start the animation loop
    requestAnimationFrame(animateFireFilter);
});