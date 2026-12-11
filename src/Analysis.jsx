import { useState, useEffect } from 'react';
import { createSimulation } from './Simulation';
import { tickSimulation } from './Simulation';
import { calculateFinance } from './Simulation';

const initialSpotsCount = 3;
const maxSpots = 10;

function createAnalysisSimulations() {
  const list = [];
  for (let spotCount = initialSpotsCount; spotCount <= maxSpots; spotCount++) {
    list.push(createSimulation(spotCount));
  }
  return list;
}

export default function Analysis() {
  const [simulations, setSimulations] = useState(createAnalysisSimulations);

  useEffect(() => {
    const timerId = setInterval(() => {
      setSimulations((previous) => {
        const next = [];
        for (const simulation of previous) {
          next.push(tickSimulation(simulation));
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timerId);
  }, []);

  const elapsedTime = simulations[0].time;

  if (elapsedTime === 0) {
    return (
      <div>
        <h2>Оптимальное количество мест</h2>
        <p>Идёт сбор статистики...</p>
      </div>
    );
  }

  const results = [];
  for (const simulation of simulations) {
    const finance = calculateFinance(simulation);
    results.push({
      spotCount: simulation.spots.length,
      served: simulation.served,
      refused: simulation.refused,
      occupancy: finance.occupancy,
      income: finance.income,
      costs: finance.costs,
      profit: finance.profit,
    });
  }

  let best = results[0];
  for (const result of results) {
    if (result.profit > best.profit) {
      best = result;
    }
  }

  return (
    <div>
      <h2>Оптимальное количество мест</h2>
      <p>Наиболее выгодно содержать: {best.spotCount} мест</p>
      <p>
        Прибыль за {elapsedTime} секунд при этом: {best.profit.toFixed(0)} рублей
      </p>

      <table border="1">
        <thead>
          <tr>
            <th>Мест</th>
            <th>Обслужено</th>
            <th>Отказов</th>
            <th>Загруженность</th>
            <th>Доход</th>
            <th>Затраты</th>
            <th>Прибыль</th>
          </tr>
        </thead>
        <tbody>
          {results.map((result) => {
            return (
              <tr key={result.spotCount}>
                <td>{result.spotCount}</td>
                <td>{result.served}</td>
                <td>{result.refused}</td>
                <td>{result.occupancy.toFixed(1)}%</td>
                <td>{result.income}</td>
                <td>{result.costs}</td>
                <td>{result.profit}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}