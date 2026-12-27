export function getTot(p) {
  return p.r1 + p.r2;
}

export function geslaagd(totaal) {
  return totaal >= 20;
}

export function medaille(t) {
  if (t >= 35) {
    return 'goud';
  } else if (t >= 30) {
    return 'zilver';
  } else if (t >= 25) {
    return 'brons';
  }
  return '';
}

export function winnaar(lijst) {
  let w = lijst[0];
  for (const p of lijst) {
    if (getTot(p) > getTot(w) || (getTot(p) == getTot(w) && p.r2 > w.r2)) {
      w = p;
    }
  }
  return w;
}

export function gemiddelde(lijst) {
  let s = 0;
  for (const p of lijst) {
    s += getTot(p);
  }
  return s / lijst.length;
}
