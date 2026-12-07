import { monitorEventLoopDelay, performance } from 'node:perf_hooks';
import { setTimeout as sleep } from 'node:timers/promises';

const delay = monitorEventLoopDelay({ resolution: 10 });
delay.enable();
await sleep(80);
const baseline = delay.percentile(99);
delay.reset();
await sleep(40);
const stop = performance.now() + 100;
while (performance.now() < stop) {
  // Pausa deliberada y acotada para observar el histograma.
}
await sleep(40);
delay.disable();
console.log({
  baselineP99Ms: baseline / 1e6,
  blockedP99Ms: delay.percentile(99) / 1e6,
});
