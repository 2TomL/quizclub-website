// Paden zijn relatief aan de werkmap; de tests rekenen daarop.
import fs from 'fs';

export function leesScores() {
  return JSON.parse(fs.readFileSync('scores.json', 'utf8'));
}

export function leesArchief() {
  const regels = fs.readFileSync('uitslagen.csv', 'utf8').split('\n');
  const res = [];
  for (let i = 1; i < regels.length; i++) {
    const d = regels[i].split(',');
    if (d.length < 4) continue;
    res.push({ datum: d[0], naam: d[1], r1: Number(d[2]), r2: Number(d[3]) });
  }
  return res;
}
