import Image from "next/image";
interface BannerProps {
  title?: string;
  image: string;
}

export const Banner = ({ title, image }: BannerProps) => {
  return (
    <div className="relative h-[300px] w-full overflow-hidden md:h-[400px]">
      <Image
        src={image}
        alt={title || "Banner"}
        fill
        priority
        className="h-full w-full object-cover"
      />
      <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
        <h1 className="mb-4 text-center text-4xl font-bold text-white md:text-6xl">{title}</h1>
      </div>
    </div>
  );
};
