/** A row of technology names. */
export default function Badges({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li
          key={item}
          className="cursor-default rounded border border-burnt/50 bg-burnt/10 px-2.5 py-0.5 text-[13px] font-medium text-champagne transition-colors duration-200 hover:border-champagne/80 hover:bg-burnt/25"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
