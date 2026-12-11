import { useState, useEffect } from 'react';
import {
  createSimulation,
  tickSimulation,
  calculateFinance,
  currentMode,
} from './Simulation';

export default function ParkingSim({ settings, onRestart }) {
  const [simulation, setSimulation] = useState(() => createSimulation(settings));

  useEffect(() => {
    if (simulation.finished) {
      return;
    }
    const timerId = setInterval(() => {
      setSimulation(tickSimulation);
    }, 1000);
    return () => clearInterval(timerId);
  }, [simulation.finished]);

  const finance = calculateFinance(simulation);
  const mode = currentMode(simulation);

  let modeText;
  if (mode === 'normal') {
    modeText = 'Обычный режим';
  } else {
    modeText = 'Час пик';
  }

  let queueContent;
  if (simulation.queue.length === 0) {
    queueContent = <p>Очередь пуста</p>;
  } else {
    queueContent = (
      <ul>
        {simulation.queue.map((car) => {
          return (
            <li key={car.id}>
              Машина {car.id}: ожидает {simulation.time - car.arrivalTime} секунд
            </li>
          );
        })}
      </ul>
    );
  }

  let occupiedNow = 0;
  for (const spot of simulation.spots) {
    if (spot.busyUntil > simulation.time) {
      occupiedNow = occupiedNow + 1;
    }
  }

  let finishedContent = null;
  if (simulation.finished) {
    finishedContent = (
      <div>
        <h3>Симуляция завершена</h3>
        <p>Машин в очереди осталось: {simulation.queue.length}</p>
        <p>Машин на парковке осталось: {occupiedNow}</p>
      </div>
    );
  }

  return (
    <div>
      <h2>Симуляция</h2>

      <button onClick={onRestart}>Запустить заново</button>

      <h3>Режим и время</h3>
      <p>Режим: {modeText}</p>
      <p>
        Время: {simulation.time} из {settings.simulationDuration} секунд
      </p>

      <h3>Результаты</h3>
      <p>Завершили стоянку: {simulation.served}</p>
      <p>Отказов при въезде: {simulation.refusedEntry}</p>
      <p>Ушли после ожидания: {simulation.leftAfterWait}</p>
      <p>Среднее ожидание из очереди: {finance.averageWait.toFixed(2)} секунд</p>
      <p>Максимальная длина очереди: {simulation.maxQueueLengthReached}</p>
      <p>Загруженность: {finance.occupancy.toFixed(1)}%</p>

      <h3>Финансы</h3>
      <p>Доход: {finance.income} рублей</p>
      <p>Не оплачено (машины на парковке): {finance.pendingIncome} рублей</p>
      <p>Затраты на создание мест: {finance.creationCost} рублей</p>
      <p>Затраты на содержание: {finance.maintenanceCost} рублей</p>
      <p>Итого затрат: {finance.costs} рублей</p>
      <p>Чистая прибыль: {finance.profit} рублей</p>

      <h3>Очередь</h3>
      {queueContent}

      <h3>Список парковочных мест</h3>
      <ul>
        {simulation.spots.map((spot) => {
          const secondsLeft = spot.busyUntil - simulation.time;
          if (secondsLeft > 0) {
            return (
              <li key={spot.id}>
                Место {spot.id}: занято (осталось {secondsLeft} секунд)
              </li>
            );
          }
          return <li key={spot.id}>Место {spot.id}: свободно</li>;
        })}
      </ul>

      {finishedContent}
    </div>
  );
}