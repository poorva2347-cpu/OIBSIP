/**
 * Calculator
 *
 * The expression is stored as a list of tokens, for example 5 + 3 × 2 is
 *   number 5, operator +, number 3, operator *, number 2
 * and is evaluated by a small parser written below (no eval or Function).
 *
 * Sections: 1. Settings and state   2. Calculation   3. Number formatting
 *           4. User actions         5. Rendering     6. Event listeners
 */
(function () {
  'use strict';

  /* 1. Settings and state ------------------------------------------------ */

  // JavaScript numbers are reliable to 15 significant digits.
  const MAX_DIGITS = 15;
  // Results are shown with one digit fewer, which hides rounding noise.
  const RESULT_PRECISION = 14;

  const OPERATOR_SYMBOLS = { '+': '+', '-': '−', '*': '×', '/': '÷' };

  /**
   * phase:  'editing' while typing, 'result' after equals, 'error' after a
   *         failed calculation.
   * tokens: { type: 'number', text } for typed numbers,
   *         { type: 'number', value } for a result carried forward,
   *         { type: 'operator', symbol } for + - * /
   */
  const state = {
    phase: 'editing',
    tokens: [],
    result: 0,
    errorMessage: '',
    hint: ''
  };

  /** An error whose message is safe to show to the user. */
  class CalculatorError extends Error {}

  function resetState() {
    state.phase = 'editing';
    state.tokens = [];
    state.result = 0;
    state.errorMessage = '';
    state.hint = '';
  }

  function lastToken() {
    return state.tokens[state.tokens.length - 1];
  }

  function isNumber(token) {
    return Boolean(token) && token.type === 'number';
  }

  function isOperator(token) {
    return Boolean(token) && token.type === 'operator';
  }

  /** True for a result carried forward, which cannot be edited digit by digit. */
  function isCarriedResult(token) {
    return isNumber(token) && token.value !== undefined;
  }

  /** True when only the sign of a negative number has been typed so far. */
  function isLoneMinus(token) {
    return isNumber(token) && token.text === '-';
  }

  /* 2. Calculation ------------------------------------------------------- */

  /**
   * Evaluates tokens with standard precedence:
   *   expression = term   { (+ | -) term }
   *   term       = number { (* | /) number }
   */
  function evaluate(tokens) {
    let position = 0;

    function nextIsOperator(first, second) {
      const token = tokens[position];
      return isOperator(token) && (token.symbol === first || token.symbol === second);
    }

    function parseNumber() {
      const token = tokens[position];
      if (!isNumber(token) || isLoneMinus(token)) {
        throw new CalculatorError('Invalid expression');
      }
      position += 1;
      return isCarriedResult(token) ? token.value : Number(token.text);
    }

    function parseTerm() {
      let total = parseNumber();
      while (nextIsOperator('*', '/')) {
        const symbol = tokens[position].symbol;
        position += 1;
        const right = parseNumber();
        total = symbol === '*' ? total * right : divide(total, right);
      }
      return total;
    }

    function parseExpression() {
      let total = parseTerm();
      while (nextIsOperator('+', '-')) {
        const symbol = tokens[position].symbol;
        position += 1;
        const right = parseTerm();
        total = add(total, symbol === '+' ? right : -right);
      }
      return total;
    }

    const answer = parseExpression();

    if (position !== tokens.length || Number.isNaN(answer)) {
      throw new CalculatorError('Invalid expression');
    }
    if (!Number.isFinite(answer)) {
      throw new CalculatorError('Number is too large');
    }
    return answer === 0 ? 0 : answer; // turns -0 into 0
  }

  function divide(left, right) {
    if (right === 0) {
      throw new CalculatorError("Can't divide by zero");
    }
    return left / right;
  }

  /**
   * Adds two numbers and drops digits beyond the precision of the larger one,
   * so 0.1 + 0.2 - 0.3 gives 0 rather than 0.0000000000000000555.
   */
  function add(left, right) {
    const sum = left + right;
    const largest = Math.max(Math.abs(left), Math.abs(right));
    if (largest === 0 || !Number.isFinite(sum)) {
      return sum;
    }
    const decimals = MAX_DIGITS - 1 - Math.floor(Math.log10(largest));
    if (decimals < 0 || decimals > 100) {
      return sum;
    }
    return Number(sum.toFixed(decimals));
  }

  /* 3. Number formatting ------------------------------------------------- */

  /** Adds thousands separators to plain number text: "-1234.50" → "−1,234.50" */
  function formatNumberText(text) {
    const isNegative = text.startsWith('-');
    const [whole, fraction] = (isNegative ? text.slice(1) : text).split('.');
    const grouped = whole.replace(/\B(?=(\d{3})+$)/g, ',');
    const decimals = fraction === undefined ? '' : '.' + fraction;
    return (isNegative ? '−' : '') + grouped + decimals;
  }

  function formatResult(value) {
    const size = Math.abs(value);

    // Very large and very small results use scientific notation.
    if (size >= 1e15 || (size > 0 && size < 1e-9)) {
      const [digits, exponent] = value.toExponential(9).split('e');
      return (Number(digits) + 'e' + Number(exponent)).replace(/-/g, '−');
    }
    if (Number.isInteger(value)) {
      return formatNumberText(String(value));
    }

    const wholeDigits = size < 1 ? 0 : Math.floor(Math.log10(size)) + 1;
    const decimals = Math.max(0, RESULT_PRECISION - wholeDigits);
    const text = value.toFixed(decimals);
    return formatNumberText(text.includes('.') ? text.replace(/\.?0+$/, '') : text);
  }

  function formatToken(token) {
    if (isOperator(token)) {
      return OPERATOR_SYMBOLS[token.symbol];
    }
    return isCarriedResult(token) ? formatResult(token.value) : formatNumberText(token.text);
  }

  /* 4. User actions ------------------------------------------------------ */

  /**
   * Returns the number being typed, starting a new one when needed
   * (after an operator, a result or an error).
   */
  function getEditableNumber() {
    if (state.phase !== 'editing' || isCarriedResult(lastToken())) {
      resetState();
    }
    if (!isNumber(lastToken())) {
      state.tokens.push({ type: 'number', text: '' });
    }
    return lastToken();
  }

  function inputDigit(digit) {
    const number = getEditableNumber();

    if (number.text.replace(/\D/g, '').length >= MAX_DIGITS) {
      state.hint = MAX_DIGITS + '-digit limit reached';
    } else if (number.text === '0' || number.text === '-0') {
      number.text = number.text.replace('0', digit); // no leading zeros
    } else {
      number.text += digit;
    }
  }

  function inputDecimal() {
    const number = getEditableNumber();

    if (number.text.includes('.')) {
      state.hint = 'This number already has a decimal point';
    } else if (number.text === '' || number.text === '-') {
      number.text += '0.';
    } else {
      number.text += '.';
    }
  }

  function inputOperator(symbol) {
    if (state.phase === 'error') {
      state.hint = 'Press C to start again';
      return;
    }
    if (state.phase === 'result') {
      // Continue the calculation from the previous result.
      const result = state.result;
      resetState();
      state.tokens.push({ type: 'number', value: result });
    }

    // A minus at the start, or after × or ÷, begins a negative number.
    const last = lastToken();
    const canStartNegative =
      !last || (isOperator(last) && (last.symbol === '*' || last.symbol === '/'));
    if (symbol === '-' && canStartNegative) {
      state.tokens.push({ type: 'number', text: '-' });
      return;
    }

    if (isLoneMinus(last)) {
      if (symbol === '-') {
        return;
      }
      state.tokens.pop(); // the new operator replaces the unfinished sign
    }

    const current = lastToken();
    if (!current) {
      state.hint = 'Enter a number first';
    } else if (isOperator(current)) {
      current.symbol = symbol;
    } else {
      if (!isCarriedResult(current) && current.text.endsWith('.')) {
        current.text = current.text.slice(0, -1);
      }
      state.tokens.push({ type: 'operator', symbol: symbol });
    }
  }

  function calculate() {
    if (state.phase !== 'editing' || state.tokens.length === 0) {
      return;
    }
    if (isOperator(lastToken()) || isLoneMinus(lastToken())) {
      state.hint = 'Enter a number to finish';
      return;
    }

    try {
      state.result = evaluate(state.tokens);
      state.phase = 'result';
      announce('Equals ' + formatResult(state.result));
    } catch (error) {
      state.phase = 'error';
      state.errorMessage =
        error instanceof CalculatorError ? error.message : 'Something went wrong';
      state.hint = 'Press C to start again';
      announce(state.errorMessage);
    }
  }

  function backspace() {
    // After equals, step back to the expression so it can be corrected.
    if (state.phase !== 'editing') {
      state.phase = 'editing';
      return;
    }

    const last = lastToken();
    if (!last) {
      return;
    }
    if (isOperator(last) || isCarriedResult(last) || last.text.length === 1) {
      state.tokens.pop();
    } else {
      last.text = last.text.slice(0, -1);
    }
  }

  function performAction(action, value) {
    state.hint = '';

    switch (action) {
      case 'digit':
        inputDigit(value);
        break;
      case 'decimal':
        inputDecimal();
        break;
      case 'operator':
        inputOperator(value);
        break;
      case 'equals':
        calculate();
        break;
      case 'backspace':
        backspace();
        break;
      case 'clear':
        resetState();
        announce('Cleared');
        break;
      default:
        return;
    }
    render();
  }

  /* 5. Rendering --------------------------------------------------------- */

  const displayElement = document.getElementById('display');
  const expressionElement = document.getElementById('expression');
  const valueElement = document.getElementById('value');
  const hintElement = document.getElementById('hint');
  const announcerElement = document.getElementById('announcer');
  const keys = Array.from(document.querySelectorAll('#keypad .key'));

  function getValueText() {
    if (state.phase === 'error') {
      return state.errorMessage;
    }
    if (state.phase === 'result') {
      return formatResult(state.result);
    }
    const lastNumber = state.tokens.filter(isNumber).pop();
    return lastNumber ? formatToken(lastNumber) : '0';
  }

  function render() {
    const expression = state.tokens.map(formatToken).join(' ');
    expressionElement.textContent =
      state.phase === 'editing' ? expression : expression + ' =';
    expressionElement.scrollLeft = expressionElement.scrollWidth;

    valueElement.textContent = getValueText();
    hintElement.textContent = state.hint;
    displayElement.classList.toggle('has-error', state.phase === 'error');
    fitValue();

    const last = lastToken();
    const activeSymbol =
      state.phase === 'editing' && isOperator(last) ? last.symbol : null;
    keys.forEach(function (key) {
      key.classList.toggle(
        'is-active',
        key.dataset.action === 'operator' && key.dataset.value === activeSymbol
      );
    });
  }

  /** Shrinks the main number until it fits on one line. */
  function fitValue() {
    valueElement.style.fontSize = '';
    const available = valueElement.clientWidth;
    const needed = valueElement.scrollWidth;
    if (needed > available) {
      const size = parseFloat(getComputedStyle(valueElement).fontSize);
      valueElement.style.fontSize = Math.floor((size * available) / needed) + 'px';
    }
  }

  function announce(message) {
    announcerElement.textContent = message;
  }

  /* 6. Event listeners --------------------------------------------------- */

  keys.forEach(function (key) {
    key.addEventListener('click', function () {
      performAction(key.dataset.action, key.dataset.value);
    });
  });

  /** Translates a keyboard key into a calculator action, or null. */
  function getKeyboardAction(pressedKey) {
    if (/^[0-9]$/.test(pressedKey)) {
      return { action: 'digit', value: pressedKey };
    }
    if (Object.hasOwn(OPERATOR_SYMBOLS, pressedKey)) {
      return { action: 'operator', value: pressedKey };
    }
    switch (pressedKey) {
      case '.':
      case ',':
        return { action: 'decimal' };
      case 'Enter':
      case '=':
        return { action: 'equals' };
      case 'Backspace':
        return { action: 'backspace' };
      case 'Escape':
        return { action: 'clear' };
      default:
        return null;
    }
  }

  /** Shows the pressed state on the matching on-screen button. */
  function flashKey(action, value) {
    const match = keys.find(function (key) {
      return key.dataset.action === action && key.dataset.value === value;
    });
    if (match) {
      match.classList.add('is-pressed');
      setTimeout(function () {
        match.classList.remove('is-pressed');
      }, 120);
    }
  }

  document.addEventListener('keydown', function (event) {
    // Leave browser shortcuts such as Ctrl + 0 alone.
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    const command = getKeyboardAction(event.key);
    if (!command) {
      return;
    }
    // Enter always calculates, even if a button still has focus from a click.
    // Space still activates the focused button for keyboard navigation.
    event.preventDefault();
    flashKey(command.action, command.value);
    performAction(command.action, command.value);
  });

  window.addEventListener('resize', fitValue);

  render();
})();
