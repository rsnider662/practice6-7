export const defaultSettings = {
  spotsCount: 3,
  minStay: 5,
  maxStay: 10,
  spotCreationCost: 100,
  spotMaintenanceCost: 20,
  ratePerSecond: 40,
  maxQueueLength: 5,
  maxWaitTime: 10,
  normalDuration: 60,
  normalInterval: 3,
  peakDuration: 30,
  peakInterval: 1,
  peakEnabled: true,
  simulationDuration: 300,
};

const storageKey = "parkingSettings";

export function loadSettings() {
  try {
    const stored = localStorage.getItem(storageKey);
    if (!stored) {
      return { ...defaultSettings };
    }
    const parsed = JSON.parse(stored);
    return { ...defaultSettings, ...parsed };
  } catch (error) {
    return { ...defaultSettings };
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(settings));
  } catch (error) {
    // если localStorage недоступен — просто игнорируем
  }
}

function randomStay(settings) {
  const range = settings.maxStay - settings.minStay + 1;
  return Math.floor(Math.random() * range) + settings.minStay;
}

function modeAt(time, settings) {
  if (!settings.peakEnabled) {
    return "normal";
  }
  const cycle = settings.normalDuration + settings.peakDuration;
  const position = time % cycle;
  if (position < settings.normalDuration) {
    return "normal";
  }
  return "peak";
}

function intervalAt(time, settings) {
  if (modeAt(time, settings) === "normal") {
    return settings.normalInterval;
  }
  return settings.peakInterval;
}

export function currentMode(simulation) {
  return modeAt(simulation.time, simulation.settings);
}

export function createSimulation(settings) {
  const spots = [];
  for (let index = 1; index <= settings.spotsCount; index++) {
    spots.push({ id: index, busyUntil: 0, entryTime: 0 });
  }
  return {
    settings: settings,
    spots: spots,
    queue: [],
    nextCarId: 1,
    nextArrivalTime: 0,
    time: 0,
    served: 0,
    refusedEntry: 0,
    leftAfterWait: 0,
    occupiedSeconds: 0,
    income: 0,
    totalWaitTime: 0,
    carsFromQueue: 0,
    maxQueueLengthReached: 0,
    finished: false,
  };
}

export function tickSimulation(previous) {
  if (previous.finished) {
    return previous;
  }

  const settings = previous.settings;
  const now = previous.time + 1;

  let served = previous.served;
  let refusedEntry = previous.refusedEntry;
  let leftAfterWait = previous.leftAfterWait;
  let income = previous.income;
  let totalWaitTime = previous.totalWaitTime;
  let carsFromQueue = previous.carsFromQueue;
  let nextCarId = previous.nextCarId;
  let nextArrivalTime = previous.nextArrivalTime;

  // Шаг 1: выезды и оплата
  const spots = [];
  for (const spot of previous.spots) {
    if (spot.busyUntil > 0 && spot.busyUntil <= now) {
      const stayDuration = spot.busyUntil - spot.entryTime;
      income = income + stayDuration * settings.ratePerSecond;
      served = served + 1;
      spots.push({ id: spot.id, busyUntil: 0, entryTime: 0 });
    } else {
      spots.push({
        id: spot.id,
        busyUntil: spot.busyUntil,
        entryTime: spot.entryTime,
      });
    }
  }

  // Шаг 2: заезд из очереди
  const queue = [];
  for (const car of previous.queue) {
    queue.push({ id: car.id, arrivalTime: car.arrivalTime });
  }

  for (let index = 0; index < spots.length; index++) {
    if (spots[index].busyUntil === 0 && queue.length > 0) {
      const car = queue.shift();
      const waitTime = now - car.arrivalTime;
      totalWaitTime = totalWaitTime + waitTime;
      carsFromQueue = carsFromQueue + 1;
      spots[index] = {
        id: spots[index].id,
        busyUntil: now + randomStay(settings),
        entryTime: now,
      };
    }
  }

  // Шаг 3: уход из очереди по истечении максимального ожидания
  const remainingQueue = [];
  for (const car of queue) {
    const waitTime = now - car.arrivalTime;
    if (waitTime >= settings.maxWaitTime) {
      leftAfterWait = leftAfterWait + 1;
    } else {
      remainingQueue.push(car);
    }
  }

  // Шаг 4: приезд новой машины — только если наступило nextArrivalTime
  if (now >= nextArrivalTime) {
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
        busyUntil: now + randomStay(settings),
        entryTime: now,
      };
    } else if (remainingQueue.length < settings.maxQueueLength) {
      remainingQueue.push({ id: nextCarId, arrivalTime: now });
      nextCarId = nextCarId + 1;
    } else {
      refusedEntry = refusedEntry + 1;
    }

    nextArrivalTime = now + intervalAt(now, settings);
  }

  // Накопление максимальной фактической длины очереди
  let maxQueueLengthReached = previous.maxQueueLengthReached;
  if (remainingQueue.length > maxQueueLengthReached) {
    maxQueueLengthReached = remainingQueue.length;
  }

  // Занятость в текущую секунду
  let occupiedNow = 0;
  for (const spot of spots) {
    if (spot.busyUntil > now) {
      occupiedNow = occupiedNow + 1;
    }
  }

  let finished = false;
  if (now >= settings.simulationDuration) {
    finished = true;
  }

  return {
    settings: settings,
    spots: spots,
    queue: remainingQueue,
    nextCarId: nextCarId,
    nextArrivalTime: nextArrivalTime,
    time: now,
    served: served,
    refusedEntry: refusedEntry,
    leftAfterWait: leftAfterWait,
    occupiedSeconds: previous.occupiedSeconds + occupiedNow,
    income: income,
    totalWaitTime: totalWaitTime,
    carsFromQueue: carsFromQueue,
    maxQueueLengthReached: maxQueueLengthReached,
    finished: finished,
  };
}

export function calculateFinance(simulation) {
  const settings = simulation.settings;
  const spotCount = simulation.spots.length;

  const income = simulation.income;

  let pendingIncome = 0;
  for (const spot of simulation.spots) {
    if (spot.busyUntil > simulation.time) {
      const parked = simulation.time - spot.entryTime;
      pendingIncome = pendingIncome + parked * settings.ratePerSecond;
    }
  }

  const creationCost = spotCount * settings.spotCreationCost;
  const maintenanceCost =
    spotCount * settings.spotMaintenanceCost * simulation.time;
  const costs = creationCost + maintenanceCost;
  const profit = income - costs;

  const capacity = spotCount * simulation.time;
  let occupancy = 0;
  if (capacity > 0) {
    occupancy = (simulation.occupiedSeconds / capacity) * 100;
  }

  let averageWait = 0;
  if (simulation.carsFromQueue > 0) {
    averageWait = simulation.totalWaitTime / simulation.carsFromQueue;
  }

  return {
    income: income,
    pendingIncome: pendingIncome,
    creationCost: creationCost,
    maintenanceCost: maintenanceCost,
    costs: costs,
    profit: profit,
    occupancy: occupancy,
    averageWait: averageWait,
  };
}
