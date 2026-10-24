import Image from "next/image";

interface LogoProps {
  className: string;
  sizes: string;
  priority: boolean;
}

export function Logo({ className, sizes, priority }: LogoProps): React.ReactNode {
  return (
    <Image
      src="/baked-bites/Logobb.png"
      alt="Baked Bites"
      width={500}
      height={500}
      sizes={sizes}
      priority={priority}
      className={className}
    />
  );
}
