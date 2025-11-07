// --- DOM Elements ---
const arrayInput = document.getElementById('arrayInput');
const generateRandomBtn = document.getElementById('generateRandom');
const algorithmSelect = document.getElementById('algorithmSelect');
const sortButton = document.getElementById('sortButton');
const arrayContainer = document.getElementById('arrayContainer');
const timeTakenSpan = document.getElementById('timeTaken');
const comparisonsSpan = document.getElementById('comparisons');
const swapsSpan = document.getElementById('swaps');
const currentAlgorithmNameSpan = document.getElementById('currentAlgorithmName');
const timeComplexitySpan = document.getElementById('timeComplexity');
const comparisonTableBody = document.querySelector('#comparisonTable tbody');
const runAllButton = document.getElementById('runAllButton');
const clearComparisonButton = document.getElementById('clearComparison');

// --- Global Variables ---
let currentArray = [];
let originalArrayForComparison = [];
let animationSpeed = 100;
let sortingInProgress = false;
let comparisonResults = [];

// --- Utility Functions ---
function parseArrayInput() {
  const input = arrayInput.value.trim();
  if (!input) {
    alert('Please enter numbers separated by commas.');
    return [];
  }
  const arr = input.split(',').map(num => parseInt(num.trim())).filter(num => !isNaN(num));
  if (arr.length === 0) alert('Invalid input.');
  return arr;
}

function generateRandomArray(size = 20, maxVal = 100) {
  const arr = Array.from({ length: size }, () => Math.floor(Math.random() * maxVal) + 1);
  arrayInput.value = arr.join(',');
  return arr;
}

function displayArray(arr, highlightedIndices = [], highlightClass = '') {
  arrayContainer.innerHTML = '';
  if (arr.length === 0) return;

  const maxVal = Math.max(...arr);
  const barWidth = 100 / arr.length;

  arr.forEach((value, index) => {
    const bar = document.createElement('div');
    bar.classList.add('array-bar');
    bar.style.width = `calc(${barWidth}% - 2px)`;
    bar.style.height = `${(value / maxVal) * 90 + 10}%`;
    bar.textContent = value;

    if (highlightedIndices.includes(index)) {
      bar.classList.add(highlightClass);
    }
    arrayContainer.appendChild(bar);
  });
}

function updatePerformanceMetrics(name, time, comps, swaps, complexity) {
  currentAlgorithmNameSpan.textContent = name;
  timeTakenSpan.textContent = `${time.toFixed(2)}ms`;
  comparisonsSpan.textContent = comps;
  swapsSpan.textContent = swaps;
  timeComplexitySpan.textContent = complexity;
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function addComparisonResult(algorithm, time, comps, swaps, complexity) {
  comparisonResults.push({ algorithm, time, comps, swaps, complexity });
  renderComparisonTable();
}

function renderComparisonTable() {
  comparisonTableBody.innerHTML = '';
  comparisonResults.forEach(result => {
    const row = comparisonTableBody.insertRow();
    row.insertCell().textContent = result.algorithm;
    row.insertCell().textContent = `${result.time.toFixed(2)}ms`;
    row.insertCell().textContent = result.comps;
    row.insertCell().textContent = result.swaps;
    row.insertCell().textContent = result.complexity;
  });
}

// --- Metrics Object ---
const sortMetrics = {
  comparisons: 0,
  swaps: 0,
  reset() {
    this.comparisons = 0;
    this.swaps = 0;
  }
};

// --- Sorting Algorithms ---

// Bubble Sort
async function bubbleSort(arr) {
  sortMetrics.reset();
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      displayArray(arr, [j, j + 1], 'comparing');
      await sleep(animationSpeed);
      sortMetrics.comparisons++;
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        sortMetrics.swaps++;
      }
    }
  }
  displayArray(arr, Array.from({ length: n }, (_, i) => i), 'sorted');
  return arr;
}

// Selection Sort
async function selectionSort(arr) {
  sortMetrics.reset();
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      displayArray(arr, [minIdx, j], 'comparing');
      await sleep(animationSpeed);
      sortMetrics.comparisons++;
      if (arr[j] < arr[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      sortMetrics.swaps++;
    }
  }
  displayArray(arr, Array.from({ length: n }, (_, i) => i), 'sorted');
  return arr;
}

// Insertion Sort
async function insertionSort(arr) {
  sortMetrics.reset();
  const n = arr.length;
  for (let i = 1; i < n; i++) {
    let key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      sortMetrics.comparisons++;
      arr[j + 1] = arr[j];
      sortMetrics.swaps++;
      displayArray(arr, [j, j + 1], 'comparing');
      await sleep(animationSpeed);
      j--;
    }
    arr[j + 1] = key;
  }
  displayArray(arr, Array.from({ length: n }, (_, i) => i), 'sorted');
  return arr;
}

// Merge Sort
async function mergeSort(arr) {
  sortMetrics.reset();
  async function merge(left, right) {
    let result = [];
    let i = 0, j = 0;
    while (i < left.length && j < right.length) {
      sortMetrics.comparisons++;
      if (left[i] < right[j]) result.push(left[i++]);
      else result.push(right[j++]);
      await sleep(animationSpeed);
    }
    return [...result, ...left.slice(i), ...right.slice(j)];
  }
  async function mergeSortHelper(array) {
    if (array.length <= 1) return array;
    const mid = Math.floor(array.length / 2);
    const left = await mergeSortHelper(array.slice(0, mid));
    const right = await mergeSortHelper(array.slice(mid));
    return await merge(left, right);
  }
  const sorted = await mergeSortHelper(arr);
  for (let i = 0; i < arr.length; i++) arr[i] = sorted[i];
  displayArray(arr, Array.from({ length: arr.length }, (_, i) => i), 'sorted');
  return arr;
}

// Quick Sort
async function quickSort(arr) {
  sortMetrics.reset();
  async function partition(low, high) {
    let pivot = arr[high];
    let i = low - 1;
    for (let j = low; j < high; j++) {
      sortMetrics.comparisons++;
      displayArray(arr, [j, high], 'comparing');
      await sleep(animationSpeed);
      if (arr[j] < pivot) {
        i++;
        [arr[i], arr[j]] = [arr[j], arr[i]];
        sortMetrics.swaps++;
      }
    }
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    sortMetrics.swaps++;
    return i + 1;
  }
  async function quickSortHelper(low, high) {
    if (low < high) {
      const pi = await partition(low, high);
      await quickSortHelper(low, pi - 1);
      await quickSortHelper(pi + 1, high);
    }
  }
  await quickSortHelper(0, arr.length - 1);
  displayArray(arr, Array.from({ length: arr.length }, (_, i) => i), 'sorted');
  return arr;
}

// Heap Sort
async function heapSort(arr) {
  sortMetrics.reset();
  const n = arr.length;

  async function heapify(n, i) {
    let largest = i;
    const left = 2 * i + 1;
    const right = 2 * i + 2;

    if (left < n) {
      sortMetrics.comparisons++;
      if (arr[left] > arr[largest]) largest = left;
    }
    if (right < n) {
      sortMetrics.comparisons++;
      if (arr[right] > arr[largest]) largest = right;
    }

    if (largest !== i) {
      [arr[i], arr[largest]] = [arr[largest], arr[i]];
      sortMetrics.swaps++;
      displayArray(arr, [i, largest], 'swapping');
      await sleep(animationSpeed);
      await heapify(n, largest);
    }
  }

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) await heapify(n, i);
  for (let i = n - 1; i > 0; i--) {
    [arr[0], arr[i]] = [arr[i], arr[0]];
    sortMetrics.swaps++;
    displayArray(arr, [0, i], 'swapping');
    await sleep(animationSpeed);
    await heapify(i, 0);
  }
  displayArray(arr, Array.from({ length: n }, (_, i) => i), 'sorted');
  return arr;
}

// Counting Sort
async function countingSort(arr) {
  sortMetrics.reset();
  const max = Math.max(...arr);
  const count = new Array(max + 1).fill(0);

  for (let i = 0; i < arr.length; i++) {
    count[arr[i]]++;
    sortMetrics.comparisons++;
    await sleep(animationSpeed);
  }

  let index = 0;
  for (let i = 0; i <= max; i++) {
    while (count[i]-- > 0) {
      arr[index++] = i;
      sortMetrics.swaps++;
      displayArray(arr, [index - 1], 'swapping');
      await sleep(animationSpeed);
    }
  }
  displayArray(arr, Array.from({ length: arr.length }, (_, i) => i), 'sorted');
  return arr;
}

// Radix Sort
async function radixSort(arr) {
  sortMetrics.reset();
  const max = Math.max(...arr);
  let exp = 1;

  async function countingSortForRadix(exp) {
    const output = new Array(arr.length).fill(0);
    const count = new Array(10).fill(0);

    for (let i = 0; i < arr.length; i++) {
      count[Math.floor(arr[i] / exp) % 10]++;
      sortMetrics.comparisons++;
    }

    for (let i = 1; i < 10; i++) count[i] += count[i - 1];

    for (let i = arr.length - 1; i >= 0; i--) {
      const idx = Math.floor(arr[i] / exp) % 10;
      output[count[idx] - 1] = arr[i];
      count[idx]--;
      sortMetrics.swaps++;
    }

    for (let i = 0; i < arr.length; i++) {
      arr[i] = output[i];
      displayArray(arr, [i], 'swapping');
      await sleep(animationSpeed);
    }
  }

  while (Math.floor(max / exp) > 0) {
    await countingSortForRadix(exp);
    exp *= 10;
  }

  displayArray(arr, Array.from({ length: arr.length }, (_, i) => i), 'sorted');
  return arr;
}

// --- Algorithm Mapping ---
const algorithms = {
  bubbleSort: { func: bubbleSort, name: 'Bubble Sort', complexity: 'O(n²)' },
  selectionSort: { func: selectionSort, name: 'Selection Sort', complexity: 'O(n²)' },
  insertionSort: { func: insertionSort, name: 'Insertion Sort', complexity: 'O(n²)' },
  mergeSort: { func: mergeSort, name: 'Merge Sort', complexity: 'O(n log n)' },
  quickSort: { func: quickSort, name: 'Quick Sort', complexity: 'O(n log n)' },
  heapSort: { func: heapSort, name: 'Heap Sort', complexity: 'O(n log n)' },
  countingSort: { func: countingSort, name: 'Counting Sort', complexity: 'O(n + k)' },
  radixSort: { func: radixSort, name: 'Radix Sort', complexity: 'O(nk)' }
};

// --- Sorting Runner ---
async function runSort(algorithmKey, isComparison = false) {
  if (sortingInProgress) return;
  sortingInProgress = true;

  const arrayToSort = isComparison ? [...originalArrayForComparison] : [...currentArray];
  const algo = algorithms[algorithmKey];
  if (!algo) {
    alert('Select a sorting algorithm.');
    sortingInProgress = false;
    return;
  }

  sortMetrics.reset();
  updatePerformanceMetrics(algo.name, 0, 0, 0, algo.complexity);
  displayArray(arrayToSort);
  await sleep(200);

  const start = performance.now();
  await algo.func(arrayToSort);
  const end = performance.now();

  updatePerformanceMetrics(algo.name, end - start, sortMetrics.comparisons, sortMetrics.swaps, algo.complexity);

  if (isComparison) addComparisonResult(algo.name, end - start, sortMetrics.comparisons, sortMetrics.swaps, algo.complexity);
  sortingInProgress = false;
}

// --- Buttons ---
generateRandomBtn.addEventListener('click', () => {
  if (sortingInProgress) return;
  currentArray = generateRandomArray();
  originalArrayForComparison = [...currentArray];
  displayArray(currentArray);
  updatePerformanceMetrics('N/A', 0, 0, 0, 'N/A');
});

sortButton.addEventListener('click', () => {
  if (sortingInProgress) return;
  currentArray = parseArrayInput();
  if (currentArray.length === 0) return;
  originalArrayForComparison = [...currentArray];
  runSort(algorithmSelect.value);
});

runAllButton.addEventListener('click', async () => {
  if (sortingInProgress) return;
  comparisonResults = [];
  renderComparisonTable();
  if (arrayInput.value.trim() === '') currentArray = generateRandomArray();
  else currentArray = parseArrayInput();

  originalArrayForComparison = [...currentArray];
  const originalSpeed = animationSpeed;
  animationSpeed = 1;

  for (const key in algorithms) {
    await runSort(key, true);
    await sleep(50);
  }

  animationSpeed = originalSpeed;
  displayArray(originalArrayForComparison);
});

clearComparisonButton.addEventListener('click', () => {
  comparisonResults = [];
  renderComparisonTable();
});

document.addEventListener('DOMContentLoaded', () => {
  currentArray = [];
  displayArray(currentArray);
});
