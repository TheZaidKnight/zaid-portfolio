/** A row of technology names. */
export default function Badges({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li
          key={item}
          className="cursor-default rounded border border-burnt/50 bg-burnt/10 px-2.5 py-0.5 text-[13px] font-medium text-champagne transition duration-200 hover:-translate-y-0.5 hover:scale-105 hover:border-champagne/80 hover:bg-burnt/25 hover:text-ivory hover:shadow-[0_0_16px_-4px_rgba(244,217,160,0.6)] motion-reduce:translate-none motion-reduce:scale-none motion-reduce:rotate-none"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
