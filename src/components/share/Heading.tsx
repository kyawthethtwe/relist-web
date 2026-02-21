interface HeadingProps {
  text: string;
  className?: string;
}

export default function Heading({ text, className }: HeadingProps) {
  return (
    <h1 className={`mb-8 text-2xl font-bold xl:text-3xl 2xl:text-4xl ${className}`}>{text}</h1>
  );
}
