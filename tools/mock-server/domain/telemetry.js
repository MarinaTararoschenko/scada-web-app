// Noise simulation
export function jitter(base, amp = 0.05) {
    return parseFloat((base + (Math.random() - 0.5) * 2 * amp).toFixed(2));
}

// Simulation of low-quality data
export function getQuality() {
    return Math.random() > 0.005 ? 'good' : 'bad';
}
