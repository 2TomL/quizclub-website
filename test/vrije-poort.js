// Alleen voor de tests: app.js heeft een vaste poort, dus kies hier een vrije en meld welke.
import net from 'node:net';

const listen = net.Server.prototype.listen;
net.Server.prototype.listen = function () {
  return listen.call(this, 0, () => console.log(`POORT=${this.address().port}`));
};
