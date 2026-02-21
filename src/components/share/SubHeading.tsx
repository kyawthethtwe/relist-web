interface SubHeadingProps {
  text: string;
  className?: string;
}

export default function SubHeading({ text, className }: SubHeadingProps) {
  return (
    <h2 className={`mb-8 text-2xl font-bold xl:text-3xl 2xl:text-4xl ${className}`}>{text}</h2>
  );
}
