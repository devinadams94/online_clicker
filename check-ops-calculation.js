// Check OPs calculation issue

// Test case 1: Starting values
let memoryMax = 1;
let cpuLevel = 1;
let opsMax = (memoryMax * 50) + (cpuLevel * 50);
console.log(`Test 1 - Start: memoryMax=${memoryMax}, cpuLevel=${cpuLevel}, opsMax=${opsMax}`);

// Test case 2: After first CPU upgrade
cpuLevel = 2;
opsMax = (memoryMax * 50) + (cpuLevel * 50);
console.log(`Test 2 - CPU upgrade: memoryMax=${memoryMax}, cpuLevel=${cpuLevel}, opsMax=${opsMax}`);

// Test case 3: What values would give opsMax = 5?
// If opsMax = 5, then (memoryMax * 50) + (cpuLevel * 50) = 5
// This means memoryMax + cpuLevel = 5/50 = 0.1
console.log("\nWhat would give opsMax = 5?");
console.log("(memoryMax * 50) + (cpuLevel * 50) = 5");
console.log("50 * (memoryMax + cpuLevel) = 5");
console.log("memoryMax + cpuLevel = 0.1");

// This is impossible with integer values!
// Let's check if there's a division somewhere

// Test case 4: Check if there's an accidental division by 10
opsMax = 50; // Initial value
console.log(`\nTest 4 - Possible division error:`);
console.log(`opsMax = ${opsMax}`);
console.log(`opsMax / 10 = ${opsMax / 10}`); // This would give 5!

// Test case 5: Check the actual formula with initial values
memoryMax = 1;
cpuLevel = 1;
opsMax = (memoryMax * 50) + (cpuLevel * 50);
console.log(`\nTest 5 - Correct calculation:`);
console.log(`memoryMax=${memoryMax}, cpuLevel=${cpuLevel}`);
console.log(`opsMax = (${memoryMax} * 50) + (${cpuLevel} * 50) = ${opsMax}`);

// Look for where 5 might come from
console.log(`\nPossible sources of 5:`);
console.log(`50 / 10 = ${50 / 10}`);
console.log(`100 / 20 = ${100 / 20}`);
console.log(`(1 * 5) + (0 * 50) = ${(1 * 5) + (0 * 50)}`);
console.log(`Math.floor(50 / 10) = ${Math.floor(50 / 10)}`);