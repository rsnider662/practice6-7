import { useState } from 'react';
import { defaultSettings } from './Simulation';

function SettingsField({ label, value, onChange, error }) {
  let errorContent = null;
  if (error) {
    errorContent = <span> — {error}</span>;
  }
  return (
    <p>
      <label>
        {label}:{' '}
        <input
          type="number"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
      {errorContent}
    </p>
  );
}

export default function Settings({ settings, onSave }) {
  const [draft, setDraft] = useState(settings);
  const [errors, setErrors] = useState({});

  function update(field, value) {
    const next = { ...draft };
    next[field] = value;
    setDraft(next);
  }

  function reset() {
    setDraft(defaultSettings);
    setErrors({});
  }

  function handleSave() {
    const newErrors = {};

    const spotsCount = Number(draft.spotsCount);
    const minStay = Number(draft.minStay);
    const maxStay = Number(draft.maxStay);
    const spotCreationCost = Number(draft.spotCreationCost);
    const spotMaintenanceCost = Number(draft.spotMaintenanceCost);
    const ratePerSecond = Number(draft.ratePerSecond);
    const maxQueueLength = Number(draft.maxQueueLength);
    const maxWaitTime = Number(draft.maxWaitTime);
    const normalDuration = Number(draft.normalDuration);
    const normalInterval = Number(draft.normalInterval);
    const peakDuration = Number(draft.peakDuration);
    const peakInterval = Number(draft.peakInterval);
    const simulationDuration = Number(draft.simulationDuration);

    if (!Number.isInteger(spotsCount) || spotsCount <= 0) {
      newErrors.spotsCount = 'положительное целое число';
    }
    if (!Number.isInteger(minStay) || minStay <= 0) {
      newErrors.minStay = 'положительное целое число';
    }
    if (!Number.isInteger(maxStay) || maxStay <= 0) {
      newErrors.maxStay = 'положительное целое число';
    }
    if (
      Number.isInteger(minStay) &&
      Number.isInteger(maxStay) &&
      minStay > maxStay
    ) {
      newErrors.minStay = 'минимум больше максимума';
      newErrors.maxStay = 'максимум меньше минимума';
    }
    if (!Number.isFinite(spotCreationCost) || spotCreationCost < 0) {
      newErrors.spotCreationCost = 'неотрицательное число';
    }
    if (!Number.isFinite(spotMaintenanceCost) || spotMaintenanceCost < 0) {
      newErrors.spotMaintenanceCost = 'неотрицательное число';
    }
    if (!Number.isFinite(ratePerSecond) || ratePerSecond < 0) {
      newErrors.ratePerSecond = 'неотрицательное число';
    }
    if (!Number.isInteger(maxQueueLength) || maxQueueLength < 0) {
      newErrors.maxQueueLength = 'неотрицательное целое число';
    }
    if (!Number.isInteger(maxWaitTime) || maxWaitTime <= 0) {
      newErrors.maxWaitTime = 'положительное целое число';
    }
    if (!Number.isInteger(normalDuration) || normalDuration <= 0) {
      newErrors.normalDuration = 'положительное целое число';
    }
    if (!Number.isInteger(normalInterval) || normalInterval <= 0) {
      newErrors.normalInterval = 'положительное целое число';
    }
    if (!Number.isInteger(peakDuration) || peakDuration <= 0) {
      newErrors.peakDuration = 'положительное целое число';
    }
    if (!Number.isInteger(peakInterval) || peakInterval <= 0) {
      newErrors.peakInterval = 'положительное целое число';
    }
    if (!Number.isInteger(simulationDuration) || simulationDuration <= 0) {
      newErrors.simulationDuration = 'положительное целое число';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onSave({
      spotsCount: spotsCount,
      minStay: minStay,
      maxStay: maxStay,
      spotCreationCost: spotCreationCost,
      spotMaintenanceCost: spotMaintenanceCost,
      ratePerSecond: ratePerSecond,
      maxQueueLength: maxQueueLength,
      maxWaitTime: maxWaitTime,
      normalDuration: normalDuration,
      normalInterval: normalInterval,
      peakDuration: peakDuration,
      peakInterval: peakInterval,
      peakEnabled: Boolean(draft.peakEnabled),
      simulationDuration: simulationDuration,
    });
  }

  return (
    <div>
      <h2>Настройки</h2>

      <h3>Общие</h3>
      <SettingsField
        label="Количество мест"
        value={draft.spotsCount}
        onChange={(value) => update('spotsCount', value)}
        error={errors.spotsCount}
      />
      <SettingsField
        label="Продолжительность моделирования, сек"
        value={draft.simulationDuration}
        onChange={(value) => update('simulationDuration', value)}
        error={errors.simulationDuration}
      />

      <h3>Время стоянки</h3>
      <SettingsField
        label="Минимальное время стоянки, сек"
        value={draft.minStay}
        onChange={(value) => update('minStay', value)}
        error={errors.minStay}
      />
      <SettingsField
        label="Максимальное время стоянки, сек"
        value={draft.maxStay}
        onChange={(value) => update('maxStay', value)}
        error={errors.maxStay}
      />

      <h3>Финансы</h3>
      <SettingsField
        label="Стоимость создания места, руб"
        value={draft.spotCreationCost}
        onChange={(value) => update('spotCreationCost', value)}
        error={errors.spotCreationCost}
      />
      <SettingsField
        label="Стоимость содержания места, руб/сек"
        value={draft.spotMaintenanceCost}
        onChange={(value) => update('spotMaintenanceCost', value)}
        error={errors.spotMaintenanceCost}
      />
      <SettingsField
        label="Тариф за секунду стоянки, руб"
        value={draft.ratePerSecond}
        onChange={(value) => update('ratePerSecond', value)}
        error={errors.ratePerSecond}
      />

      <h3>Очередь</h3>
      <SettingsField
        label="Максимальная длина очереди (0 — без очереди)"
        value={draft.maxQueueLength}
        onChange={(value) => update('maxQueueLength', value)}
        error={errors.maxQueueLength}
      />
      <SettingsField
        label="Максимальное время ожидания, сек"
        value={draft.maxWaitTime}
        onChange={(value) => update('maxWaitTime', value)}
        error={errors.maxWaitTime}
      />

      <h3>Часы пик</h3>
      <p>
        <label>
          <input
            type="checkbox"
            checked={Boolean(draft.peakEnabled)}
            onChange={(event) => update('peakEnabled', event.target.checked)}
          />{' '}
          Включить часы пик
        </label>
      </p>
      <SettingsField
        label="Длительность обычного режима, сек"
        value={draft.normalDuration}
        onChange={(value) => update('normalDuration', value)}
        error={errors.normalDuration}
      />
      <SettingsField
        label="Интервал приезда в обычном режиме, сек"
        value={draft.normalInterval}
        onChange={(value) => update('normalInterval', value)}
        error={errors.normalInterval}
      />
      <SettingsField
        label="Длительность часа пик, сек"
        value={draft.peakDuration}
        onChange={(value) => update('peakDuration', value)}
        error={errors.peakDuration}
      />
      <SettingsField
        label="Интервал приезда в час пик, сек"
        value={draft.peakInterval}
        onChange={(value) => update('peakInterval', value)}
        error={errors.peakInterval}
      />

      <div>
        <button onClick={handleSave}>Сохранить и запустить</button>
        <button onClick={reset}>Сбросить поля</button>
      </div>
    </div>
  );
}