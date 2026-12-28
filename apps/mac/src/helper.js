const { execFile, spawn } = require('node:child_process');
const readline = require('node:readline');

/**
 * The camera notch of each display, from the helper.
 * Gives [] if the helper cannot run, and the Island then shows as a floating bar.
 * @returns {Promise<{id: number, notch?: {width: number, height: number}}[]>}
 */
function readNotches(helper) {
  return new Promise((resolve) => {
    execFile(helper, ['screens'], { timeout: 2000 }, (error, stdout) => {
      try {
        if (error) throw error;
        resolve(JSON.parse(stdout).screens);
      } catch (failure) {
        console.error('Could not read the notch size:', failure.message);
        resolve([]);
      }
    });
  });
}

/**
 * Has macOS ask to use the microphone and speech recognition, the first time only.
 * Resolves once the user has answered. A refusal is reported later, by `listen`.
 */
function askForVoice(helper) {
  return new Promise((resolve) => {
    execFile(helper, ['permissions'], (error) => {
      if (error) console.error('Could not ask for the microphone:', error.message);
      resolve();
    });
  });
}

/**
 * Starts listening on the microphone, in the language this Mac is set to.
 * `onEvent` gets {type: 'ready'}, {type: 'heard', text} and {type: 'error', reason}.
 * @returns {() => void} stops listening
 */
function listen(helper, onEvent) {
  const child = spawn(helper, ['listen'], { stdio: ['pipe', 'pipe', 'inherit'] });
  let finished = false;
  const fail = () => {
    if (finished) return;
    finished = true;
    onEvent({ type: 'error', reason: 'unavailable' });
  };
  readline.createInterface({ input: child.stdout }).on('line', (line) => {
    if (finished) return;
    const event = JSON.parse(line);
    if (event.type === 'error') finished = true;
    onEvent(event);
  });
  // macOS ends the helper without a word if it may not use the microphone at all.
  child.on('error', fail);
  child.on('exit', fail);
  return () => {
    finished = true;
    // The helper stops when its input closes.
    child.stdin.end();
  };
}

module.exports = { askForVoice, listen, readNotches };
