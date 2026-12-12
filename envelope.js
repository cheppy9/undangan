const copyButtons = document.querySelectorAll('[data-copy-account]');

const SUCCESS_MESSAGE = 'Nomor rekening berhasil disalin.';
const FAILURE_MESSAGE = 'Nomor belum tersalin. Silakan salin secara manual.';
const COPIED_LABEL = 'Tersalin ✓';
const RESET_DELAY = 1800;

/**
 * Copy text to the clipboard.
 * Falls back to a hidden textarea + execCommand when the async Clipboard API
 * is unavailable (e.g. insecure contexts such as file://).
 */
async function writeToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to the legacy path below.
    }
  }

  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.top = '0';
  field.style.left = '-9999px';
  field.style.opacity = '0';
  document.body.append(field);

  let copied = false;
  try {
    field.select();
    field.setSelectionRange(0, text.length);
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  } finally {
    field.remove();
  }

  return copied;
}

/** Restart a CSS animation by removing the class, forcing reflow, re-adding. */
function replayClass(element, className) {
  if (!element) return;
  element.classList.remove(className);
  // Reading offsetWidth forces a synchronous reflow so the animation restarts.
  const reflow = element.offsetWidth;
  if (reflow >= 0) element.classList.add(className);
}

copyButtons.forEach((button) => {
  const card = button.closest('.envelope__account');
  const status = card?.querySelector('[data-copy-status]');
  const defaultLabel = button.textContent.trim();
  let resetTimer;

  button.addEventListener('click', async () => {
    const accountNumber = (button.dataset.accountNumber || '').trim();
    if (!accountNumber) return;

    const copied = await writeToClipboard(accountNumber);

    clearTimeout(resetTimer);

    if (status) {
      status.textContent = copied ? SUCCESS_MESSAGE : FAILURE_MESSAGE;
      replayClass(status, 'is-visible');
    }

    if (!copied) return;

    button.textContent = COPIED_LABEL;
    button.classList.add('is-copied');
    replayClass(card, 'is-copied');

    resetTimer = setTimeout(() => {
      button.textContent = defaultLabel;
      button.classList.remove('is-copied');
      card?.classList.remove('is-copied');
    }, RESET_DELAY);
  });
});
