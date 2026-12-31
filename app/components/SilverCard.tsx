export default function SilverCard() {
  return (
    <article className="rounded-lg border border-[#e2e5dc] bg-[#fffefa] p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-medium">Silver</h2>
        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#9ba7a4]" />
      </div>
      <p className="mt-6 text-3xl font-semibold">—</p>
      <p className="mt-1 text-sm text-[#667066]">Price per kilogram</p>
      <p className="mt-5 border-t border-[#eceee8] pt-3 text-xs text-[#7b8379]">
        Rate data will appear here
      </p>
    </article>
  );
}