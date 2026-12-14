import { DEVICES, DEFAULT_CTX } from '../data/devices';
import { ENERGY } from '../data/energyForms';
import type { EnergyForm, EnergyPacket, ExperimentResult, SimContext, StageResult } from '../types';

// ─────────────────────────────────────────────────────────────
//  ENERGY ENGINE
//  Pure functions: given an input packet and a chain of devices,
//  compute every energy flow. Nothing displayed in the UI is
//  hard-coded — it all comes from here.
//
//  Invariant: Σ outputs === Σ inputs (energy is conserved within
//  the simulation boundary). We round to 0.1 J and push any
//  rounding residue into the largest output so the books balance.
// ─────────────────────────────────────────────────────────────

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Split `total` joules by fractions, rounded to 0.1 J, guaranteed to sum exactly to total. */
export function splitEnergy(total: number, fractions: number[]): number[] {
  const parts = fractions.map((f) => round1(total * f));
  const residue = round1(total - parts.reduce((a, b) => a + b, 0));
  if (residue !== 0) {
    const iMax = parts.indexOf(Math.max(...parts));
    parts[iMax] = round1(parts[iMax] + residue);
  }
  return parts;
}

/**
 * Run an experiment: energy flows through each device in order.
 * The device's "carried" output feeds the next device; all other
 * outputs leave the chain (usually to the surroundings).
 */
export function runExperiment(
  input: EnergyPacket,
  deviceIds: string[],
  target: EnergyForm,
  ctx: SimContext = DEFAULT_CTX,
): ExperimentResult {
  const stages: StageResult[] = [];
  const finalPackets: ExperimentResult['finalPackets'] = [];
  let stream: EnergyPacket = { form: input.form, joules: input.joules };
  let totalInputJ = input.joules;
  let stoppedAt = -1;

  deviceIds.forEach((id, i) => {
    if (stoppedAt >= 0) return;
    const device = DEVICES[id];
    if (!device) return;

    // Incompatible: the device simply cannot accept this energy form → nothing converts.
    if (!device.accepts.includes(stream.form)) {
      stages.push({
        deviceId: id,
        inputForm: stream.form,
        inputJ: stream.joules,
        outputs: [],
        incompatible: `${device.name} needs ${device.accepts.map((f) => ENERGY[f].short.toLowerCase()).join(' or ')} energy, but received ${ENERGY[stream.form].short.toLowerCase()} energy. No conversion happened.`,
      });
      stoppedAt = i;
      return;
    }

    // Some devices need extra energy from outside (e.g. a heat pump needs work).
    let externalIn: StageResult['externalIn'];
    let stageIn = stream.joules;
    if (device.externalWork) {
      const extra = round1(stream.joules * device.externalWork.fractionOfInput);
      externalIn = { form: device.externalWork.form, joules: extra, label: device.externalWork.label };
      stageIn = round1(stageIn + extra);
      totalInputJ = round1(totalInputJ + extra);
    }

    const specs = device.convert(ctx);
    const joules = splitEnergy(stageIn, specs.map((s) => s.fraction));
    const outputs = specs.map((s, k) => ({
      form: s.form,
      joules: joules[k],
      destination: s.destination,
      carried: !!s.carried,
    }));

    stages.push({ deviceId: id, inputForm: stream.form, inputJ: stream.joules, externalIn, outputs });

    const isLast = i === deviceIds.length - 1;
    outputs.forEach((o) => {
      if (o.carried && !isLast) return; // flows on to the next device
      finalPackets.push({ form: o.form, joules: o.joules, destination: o.destination, role: 'transferred', stage: i });
    });
    const carried = outputs.find((o) => o.carried)!;
    stream = { form: carried.form, joules: carried.joules };
  });

  // If the chain stopped on an incompatible device, the stream stays in its current form.
  if (stoppedAt >= 0 || deviceIds.length === 0) {
    finalPackets.push({
      form: stream.form,
      joules: stream.joules,
      destination: stoppedAt === 0 || deviceIds.length === 0 ? 'Still in its original form' : 'Left unconverted',
      role: 'unconverted',
      stage: Math.max(stoppedAt, 0),
    });
  }

  // Useful energy = energy that ends in the TARGET form at the end of the chain.
  const lastStage = stoppedAt >= 0 ? stoppedAt : stages.length - 1;
  let recoveredJ = 0;
  finalPackets.forEach((p) => {
    const atEnd = p.stage === lastStage || p.role === 'unconverted';
    if (p.form === target && atEnd && !(stoppedAt === 0 && p.role === 'unconverted')) {
      p.role = 'recovered';
      recoveredJ = round1(recoveredJ + p.joules);
    }
  });
  const unconvertedJ = round1(finalPackets.filter((p) => p.role === 'unconverted').reduce((a, p) => a + p.joules, 0));
  const transferredJ = round1(totalInputJ - recoveredJ - unconvertedJ);
  const sumOut = round1(finalPackets.reduce((a, p) => a + p.joules, 0));

  return {
    input,
    target,
    stages,
    finalPackets,
    totalInputJ,
    recoveredJ,
    transferredJ,
    unconvertedJ,
    // Recovery Efficiency = (Useful Energy Recovered / Energy Input) × 100
    efficiency: totalInputJ > 0 ? round1((recoveredJ / totalInputJ) * 100) : 0,
    balanced: Math.abs(sumOut - totalInputJ) < 0.05,
    deviceIds,
  };
}

/** Human readable equation like "Electrical Energy → Light Energy + Thermal Energy". */
export function resultEquation(r: ExperimentResult): string {
  if (r.stages.length === 0) return ENERGY[r.input.form].label;
  const parts: string[] = [ENERGY[r.input.form].label];
  r.stages.forEach((s) => {
    if (s.incompatible) {
      parts.push('✕ (no conversion)');
      return;
    }
    const outs = Array.from(new Set(s.outputs.map((o) => ENERGY[o.form].label)));
    parts.push(outs.join(' + '));
  });
  return parts.join(' → ');
}

/** Perfect Undo requires ALL energy back in the target form with nothing spread to the surroundings. */
export function isPerfectUndo(r: ExperimentResult): boolean {
  return r.recoveredJ >= r.totalInputJ - 0.01 && r.transferredJ <= 0.01 && r.unconvertedJ <= 0.01;
}
