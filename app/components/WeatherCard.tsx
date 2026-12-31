export default function WeatherCard() {
  return (
    <article className="rounded-lg border border-[#e2e5dc] bg-[#fffefa] p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-medium">Weather</h2>
        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#7896a0]" />
      </div>
      <p className="mt-6 text-3xl font-semibold">—°</p>
      <p className="mt-1 text-sm text-[#667066]">Kanpur conditions</p>
      <p className="mt-5 border-t border-[#eceee8] pt-3 text-xs text-[#7b8379]">
        Weather data will appear here
      </p>
    </article>
  );
}