const initialSpotsCount = 3;
const extraSpotCost = 100;
const maintenancePerSecond = 20;
const incomePerClient = 300;
const minStay = 5;
const maxStay = 10;

function randomStay() {
  const range = maxStay - minStay + 1;
  return Math.floor(Math.random() * range) + minStay;
}

export function createSimulation(spotCount) {
  const spots = [];
  for (let index = 1; index <= spotCount; index++) {
    spots.push({ id: index, busyUntil: 0 });
  }
  return {
    spots: spots,
    time: 0,
    served: 0,
    refused: 0,
    occupiedSeconds: 0,
  };
}

export function tickSimulation(previous) {
  const now = previous.time + 1;

  const spots = [];
  for (const spot of previous.spots) {
    if (spot.busyUntil > 0 && spot.busyUntil <= now) {
      spots.push({ id: spot.id, busyUntil: 0 });
    } else {
      spots.push({ id: spot.id, busyUntil: spot.busyUntil });
    }
  }

  let served = previous.served;
  let refused = previous.refused;

  let freeIndex = -1;
  for (let index = 0; index < spots.length; index++) {
    if (spots[index].busyUntil === 0) {
      freeIndex = index;
      break;
    }
  }

  if (freeIndex !== -1) {
    spots[freeIndex] = {
      id: spots[freeIndex].id,
      busyUntil: now + randomStay(),
    };
    served = served + 1;
  } else {
    refused = refused + 1;
  }

  let occupiedNow = 0;
  for (const spot of spots) {
    if (spot.busyUntil > now) {
      occupiedNow = occupiedNow + 1;
    }
  }

  return {
    spots: spots,
    time: now,
    served: served,
    refused: refused,
    occupiedSeconds: previous.occupiedSeconds + occupiedNow,
  };
}

export function calculateFinance(simulation) {
  const spotCount = simulation.spots.length;

  const income = simulation.served * incomePerClient;
  const creationCost =
    Math.max(0, spotCount - initialSpotsCount) * extraSpotCost;
  const maintenanceCost = spotCount * maintenancePerSecond * simulation.time;
  const costs = creationCost + maintenanceCost;
  const profit = income - costs;

  const capacity = spotCount * simulation.time;
  let occupancy = 0;
  if (capacity > 0) {
    occupancy = (simulation.occupiedSeconds / capacity) * 100;
  }

  return {
    income: income,
    creationCost: creationCost,
    maintenanceCost: maintenanceCost,
    costs: costs,
    profit: profit,
    occupancy: occupancy,
  };
}
