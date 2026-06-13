interface EmotionSliderProps {
  value: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}

export function EmotionSlider({ value, disabled = false, onChange }: EmotionSliderProps) {
  return (
    <div className="space-y-4">
      <input
        aria-label="情绪评分"
        className="h-2 w-full cursor-pointer rounded-full disabled:cursor-not-allowed disabled:opacity-50"
        disabled={disabled}
        max={10}
        min={0}
        onChange={(event) => onChange(Number(event.target.value))}
        step={1}
        type="range"
        value={value}
      />
      <div className="flex justify-between text-xs font-medium text-ink/52">
        <span>0</span>
        <span>5</span>
        <span>10</span>
      </div>
    </div>
  );
}

