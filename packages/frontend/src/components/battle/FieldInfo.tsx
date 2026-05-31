import { useBattleStore } from '@/store/battleStore'
import type { WeatherType, FieldType } from '@rocopvp/shared'

const WEATHER_LABELS: Record<string, string> = {
  sunny: '☀️ 晴天',
  rainy: '🌧️ 雨天',
  snowy: '❄️ 雪天',
  sandy: '🏜️ 沙暴',
  windy: '🌬️ 大风',
}

const FIELD_LABELS: Record<string, string> = {
  electric: '⚡ 电气场地',
  grass: '🌿 青草场地',
  misty: '🌫️ 迷雾场地',
  psychic: '🔮 精神场地',
}

interface FieldInfoProps {
  round: number
  weather: WeatherType | null
  field: FieldType | null
  onWeatherChange: (w: WeatherType | null) => void
  onFieldChange: (f: FieldType | null) => void
}

export default function FieldInfo({
  round, weather, field, onWeatherChange, onFieldChange,
}: FieldInfoProps) {
  return (
    <div className="bg-white rounded-lg p-2 border border-gray-100">
      <h4 className="text-xs font-medium text-gray-600 mb-1">战场信息</h4>

      <div className="space-y-1 text-xs">
        {/* 回合 */}
        <div className="flex justify-between">
          <span className="text-gray-500">回合</span>
          <span className="font-medium">{round}</span>
        </div>

        {/* 天气 */}
        <div className="flex justify-between items-center">
          <span className="text-gray-500">天气</span>
          <select
            value={weather || ''}
            onChange={e => onWeatherChange(e.target.value ? e.target.value as WeatherType : null)}
            className="text-xs border border-gray-200 rounded px-1 py-0.5"
          >
            <option value="">无</option>
            <option value="sunny">{WEATHER_LABELS.sunny}</option>
            <option value="rainy">{WEATHER_LABELS.rainy}</option>
            <option value="snowy">{WEATHER_LABELS.snowy}</option>
            <option value="sandy">{WEATHER_LABELS.sandy}</option>
            <option value="windy">{WEATHER_LABELS.windy}</option>
          </select>
        </div>

        {/* 场地 */}
        <div className="flex justify-between items-center">
          <span className="text-gray-500">场地</span>
          <select
            value={field || ''}
            onChange={e => onFieldChange(e.target.value ? e.target.value as FieldType : null)}
            className="text-xs border border-gray-200 rounded px-1 py-0.5"
          >
            <option value="">无</option>
            <option value="electric">{FIELD_LABELS.electric}</option>
            <option value="grass">{FIELD_LABELS.grass}</option>
            <option value="misty">{FIELD_LABELS.misty}</option>
            <option value="psychic">{FIELD_LABELS.psychic}</option>
          </select>
        </div>
      </div>
    </div>
  )
}
