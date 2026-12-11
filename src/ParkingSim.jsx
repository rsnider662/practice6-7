import { useState, useEffect } from 'react';
import { createSimulation } from './Simulation';
import { tickSimulation } from './Simulation';
import { calculateFinance } from './Simulation';

const initialSpotsCount = 3;

export default function ParkingSim() {
  const [simulation, setSimulation] = useState(() =>
    createSimulation(initialSpotsCount)
  );

  useEffect(() => {
    const timerId = setInterval(() => {
      setSimulation(tickSimulation);
    }, 1000);
    return () => clearInterval(timerId);
  }, []);

  function handleAddSpot() {
    setSimulation((previous) => {
      const spots = [];
      for (const spot of previous.spots) {
        spots.push(spot);
      }
      spots.push({ id: previous.spots.length + 1, busyUntil: 0 });
      return {
        spots: spots,
        time: previous.time,
        served: previous.served,
        refused: previous.refused,
        occupiedSeconds: previous.occupiedSeconds,
      };
    });
  }

  const finance = calculateFinance(simulation);

  return (
    <div>
      <h2>Симуляция</h2>

      <button onClick={handleAddSpot}>Добавить место</button>

      <h3>Результаты</h3>
      <p>Время: {simulation.time} секунд</p>
      <p>Обслужено машин: {simulation.served}</p>
      <p>Отказов: {simulation.refused}</p>
      <p>Загруженность: {finance.occupancy.toFixed(1)}%</p>

      <h3>Финансы</h3>
      <p>Доход: {finance.income} рублей</p>
      <p>Затраты на создание мест: {finance.creationCost} рублей</p>
      <p>Итого затрат: {finance.costs} рублей</p>
      <p>Чистая прибыль: {finance.profit} рублей</p>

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
    </div>
  );
}