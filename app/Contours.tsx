// One flexible coastline supplies the entire family of elevation lines.
export function Contours({ name }: { name: string }) {
  const ridge = name + "-ridge";
  return (
    <div className={"contours " + name} aria-hidden="true">
      <svg viewBox="0 0 640 640" fill="none" stroke="currentColor">
        <defs>
          <path
            id={ridge}
            className="ridgeline"
            vectorEffect="non-scaling-stroke"
            d="M296 -110 Q263 18 372 82 T457 209 C425 281 568 287 583 357 S527 466 447 438 C375 412 351 452 325 499 C266 608 223 531 145 581 Q47 646 -110 546"
          />
        </defs>
        {Array.from({ length: 25 }, (_, i) => {
          const offset = i * (11.5 + i * 0.39);
          return (
            <g
              key={i}
              transform={`translate(${-offset} ${-offset * 0.87}) rotate(${-i * 0.43} 260 360)`}
            >
              <use
                href={"#" + ridge}
                strokeOpacity={i % 5 === 0 ? 0.46 : 0.24}
              />
              {i % 5 === 0 && (
                <use
                  href={"#" + ridge}
                  className="glint"
                  strokeLinecap="round"
                  strokeDasharray="1 9 22 5 4 840"
                  strokeDashoffset={i * 75}
                />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
