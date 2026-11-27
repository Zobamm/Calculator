// ===== 1. Basic math functions =====
function add(a, b) {
  return a + b;
}

function subtract(a, b) {
  return a - b;
}

function multiply(a, b) {
  return a * b;
}

function divide(a, b) {
  if (b === 0) {
    return "Nice try! Can't divide by zero 🙃";
  }
  return a / b;
}

// ===== 2. operate() =====
function operate(operator, a, b) {
  a = Number(a);
  b = Number(b);

  let result;
  if (operator === "+") result = add(a, b);
  else if (operator === "-") result = subtract(a, b);
  else if (operator === "×") result = multiply(a, b);
  else if (operator === "÷") result = divide(a, b);
  else return null;

  // Round long decimals so they don't overflow
  if (typeof result === "number") {
    result = Math.round(result * 100000000) / 100000000;
  }
  return result;
}

// ===== State variables =====
let firstNumber = "";
let secondNumber = "";
let currentOperator = null;
let displayValue = "0";
let justCalculated = false;   // true after "=" was pressed
let waitingForSecond = false; // true right after operator pressed

// ===== DOM references =====
const display = document.querySelector("#display");

// ===== Update display =====
function updateDisplay() {
  display.textContent = displayValue;
}

// ===== Digit button handler =====
function inputDigit(digit) {
  // If a result is on screen and user types a digit, start fresh
  if (justCalculated) {
    displayValue = "0";
    firstNumber = "";
    secondNumber = "";
    currentOperator = null;
    justCalculated = false;
  }

  // If we just pressed an operator, the next digit starts the second number
  if (waitingForSecond) {
    displayValue = "0";
    waitingForSecond = false;
  }

  if (displayValue === "0") {
    displayValue = digit;
  } else {
    displayValue = displayValue + digit;
  }

  updateDisplay();
}

// ===== Operator button handler =====
function inputOperator(op) {
  // If we already have a first number, an operator, and a second number,
  // evaluate the pending operation first (chained calculation)
  if (currentOperator !== null && !waitingForSecond && firstNumber !== "") {
    const result = operate(currentOperator, firstNumber, displayValue);
    displayValue = String(result);
    firstNumber = displayValue;
    updateDisplay();

    // If divide by zero produced the error string, reset everything
    if (typeof result === "string") {
      resetCalculator();
      return;
    }
  } else {
    // First operator: store the first number
    firstNumber = displayValue;
  }

  currentOperator = op;
  waitingForSecond = true;
  justCalculated = false;
}

// ===== Equals button handler =====
function inputEquals() {
  // Need an operator and a first number to do anything
  if (currentOperator === null || firstNumber === "") {
    return;
  }

  // If user pressed = right after an operator, do nothing
  if (waitingForSecond) {
    return;
  }

  const result = operate(currentOperator, firstNumber, displayValue);
  displayValue = String(result);
  updateDisplay();

  // If divide-by-zero string, reset state but keep message on screen
  if (typeof result === "string") {
    resetCalculator();
    return;
  }

  // Prepare for possible chaining: result becomes new first number
  firstNumber = displayValue;
  secondNumber = "";
  currentOperator = null;
  justCalculated = true;
  waitingForSecond = false;
}

// ===== Decimal button =====
function inputDecimal() {
  if (justCalculated) {
    displayValue = "0";
    firstNumber = "";
    currentOperator = null;
    justCalculated = false;
  }

  if (waitingForSecond) {
    displayValue = "0";
    waitingForSecond = false;
  }

  // Don't allow more than one decimal point
  if (!displayValue.includes(".")) {
    displayValue = displayValue + ".";
    updateDisplay();
  }
}

// ===== Backspace =====
function inputBackspace() {
  if (justCalculated) return;

  displayValue = displayValue.slice(0, -1);
  if (displayValue === "" || displayValue === "-") {
    displayValue = "0";
  }
  updateDisplay();
}


// ===== Clear =====
function resetCalculator() {
  firstNumber = "";
  secondNumber = "";
  currentOperator = null;
  displayValue = "0";
  justCalculated = false;
  waitingForSecond = false;
  updateDisplay();
}

// ===== Wire up all buttons =====
const digitButtons = document.querySelectorAll(".digit");
digitButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    inputDigit(button.dataset.digit);
  });
});

const operatorButtons = document.querySelectorAll(".operator");
operatorButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    inputOperator(button.dataset.op);
  });
});

document.querySelector("#equals").addEventListener("click", inputEquals);
document.querySelector("#decimal").addEventListener("click", inputDecimal);
document.querySelector("#backspace").addEventListener("click", inputBackspace);
document.querySelector("#clear").addEventListener("click", resetCalculator);

// ===== Keyboard support =====
document.addEventListener("keydown", function (event) {
  const key = event.key;

  if (key >= "0" && key <= "9") {
    inputDigit(key);
  } else if (key === "+") {
    inputOperator("+");
  } else if (key === "-") {
    inputOperator("-");
  } else if (key === "*") {
    inputOperator("×");
  } else if (key === "/") {
    inputOperator("÷");
  } else if (key === "Enter" || key === "=") {
    inputEquals();
  } else if (key === ".") {
    inputDecimal();
  } else if (key === "Backspace") {
    inputBackspace();
  } else if (key === "Escape" || key.toLowerCase() === "c") {
    resetCalculator();
  }
});

// Initial display
updateDisplay();