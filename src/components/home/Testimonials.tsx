import Image from "next/image";
import MainPadding from "../theme/MainPadding";
export interface Testimonial {
  id: string;
  name: string;
  role: "Buyer" | "Seller";
  content: string;
  avatar: string;
}

const testimonials: Testimonial[] = [
  {
    id: "1",
    name: "Elena Rodriguez",
    role: "Seller",
    content:
      "I cleared out my garage in a weekend and made over $400. The app made listing so fast - literally took seconds per item.",
    avatar: "profile.jpg",
  },
  {
    id: "2",
    name: "Marcus Chen",
    role: "Buyer",
    content:
      "Found a vintage turntable for half the price of retail. The seller was super friendly and we met at a local coffee shop. 10/10.",
    avatar: "profile.jpg",
  },
  {
    id: "3",
    name: "Sarah Jenkins",
    role: "Seller",
    content:
      "Love the eco-friendly focus. It feels good knowing my old clothes are getting a second life instead of ending up in a landfill.",
    avatar: "profile.jpg",
  },
];

const Testimonials = () => {
  return (
    <section className="border-t border-slate-50 bg-white py-24">
      <MainPadding>
        <div className="mb-16 text-center">
          <h2 className="text-3xl font-bold text-dark md:text-4xl">Community Stories</h2>
          <p className="mt-4 text-lg text-slate-500">Real people, real savings, real impact.</p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="relative rounded-3xl bg-slate-50 p-8 transition-shadow duration-300 hover:shadow-lg"
            >
              <div className="absolute -top-6 left-8">
                <Image
                  src="/profile.jpg"
                  alt={t.name}
                  width={64}
                  height={64}
                  className="rounded-full border-4 border-white object-cover shadow-md"
                />
              </div>
              <div className="mt-8">
                <p className="mb-6 italic leading-relaxed text-slate-600">
                  &ldquo;{t.content}&rdquo;
                </p>
                <div>
                  <h4 className="font-bold text-dark">{t.name}</h4>
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-bold uppercase ${t.role === "Seller" ? "bg-orange-100 text-orange-600" : "bg-blue-100 text-blue-600"}`}
                  >
                    {t.role}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </MainPadding>
    </section>
  );
};

export default Testimonials;
