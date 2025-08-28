const fs = require("fs");

// Decode y-value string in the given base using BigInt
function decode(val, base) {
    const digits = '0123456789abcdefghijklmnopqrstuvwxyz';
    let result = 0n;
    const baseBig = BigInt(base);
    
    for (let i = 0; i < val.length; i++) {
        const char = val[i].toLowerCase();
        const digitValue = BigInt(digits.indexOf(char));
        result = result * baseBig + digitValue;
    }
    
    return result;
}

// Lagrange interpolation at x = 0 using BigInt
function lagrangeAtZero(points, k) {
    let secret = 0n;
    
    for (let i = 0; i < k; i++) {
        let xi = BigInt(points[i].x);
        let yi = BigInt(points[i].y);
        let numerator = 1n;
        let denominator = 1n;
        
        for (let j = 0; j < k; j++) {
            if (i !== j) {
                let xj = BigInt(points[j].x);
                numerator *= -xj;
                denominator *= (xi - xj);
            }
        }
        
        let term = yi * numerator / denominator;
        secret += term;
    }
    
    return secret;
}

function main() {
    try {
        const data = JSON.parse(fs.readFileSync("testcase.json", "utf8"));
        const n = data.keys.n;
        const k = data.keys.k;

        console.log(`n: ${n}, k: ${k}`);

        let points = [];
        
        // Get all available points (not all numbers 1-10 might be present)
        for (let key in data) {
            if (key !== "keys") {
                const pointData = data[key];
                const x = parseInt(key);
                const base = parseInt(pointData.base);
                const val = pointData.value;
                
                const y = decode(val, base);
                points.push({ x, y });
                console.log(`Point ${key}: x=${x}, y=${y} (base ${base})`);
            }
        }

        // Sort points by x value and take first k points
        points.sort((a, b) => a.x - b.x);
        const subset = points.slice(0, k);

        console.log(`\nUsing ${k} points for interpolation:`);
        subset.forEach((point, index) => {
            console.log(`Point ${index + 1}: (${point.x}, ${point.y})`);
        });

        const secret = lagrangeAtZero(subset, k);
        console.log("\nSecret (c):", secret.toString());

    } catch (error) {
        console.error("Error:", error.message);
    }
}

main();