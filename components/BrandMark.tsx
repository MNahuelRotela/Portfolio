type BrandMarkProps = {
  className?: string;
  title?: string;
};

export default function BrandMark({ className = "", title }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 104 64"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
    >
      {title && <title>{title}</title>}
      <path d="M10 56V18L20 27V56H10Z" fill="currentColor" />
      <path d="M10 8H19L67 56H55L10 18V8Z" fill="currentColor" />
      <path
        d="M42 8H70C83 8 91 15 91 26C91 35 85 41 76 43L99 56H84L57 39H70C77 39 82 34 82 26C82 20 77 16 70 16H52V39L42 31V8Z"
        fill="currentColor"
      />
    </svg>
  );
}
