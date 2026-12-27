// Verbergt de rijen waarvan de naam de zoekterm niet bevat.
const veld = document.getElementById('zoek');

function filter() {
  const term = veld.value.trim().toLowerCase();
  // rij 0 is de kopregel
  for (const rij of Array.from(document.getElementById('scores').rows).slice(1)) {
    rij.hidden = !rij.cells[0].textContent.toLowerCase().includes(term);
  }
}

veld.addEventListener('input', filter);
// de browser kan een oude zoekterm terugzetten na "vorige"
window.addEventListener('pageshow', filter);
