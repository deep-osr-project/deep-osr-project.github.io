const copy = document.querySelector('#copy');
const entry = document.querySelector('#bibtex code');
const label = copy.querySelector('span');
let timer;

copy.hidden = false;
copy.addEventListener('click', async () => {
  let copied = false;
  try {
    await navigator.clipboard.writeText(entry.textContent);
    copied = true;
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(entry);
    if (document.execCommand('copy')) {
      selection.removeAllRanges();
      copied = true;
    }
  }
  label.textContent = copied ? 'Copied' : 'Text selected';
  clearTimeout(timer);
  timer = setTimeout(() => { label.textContent = 'Copy'; }, 2200);
});
