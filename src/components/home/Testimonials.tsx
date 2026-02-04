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
    <section className="py-24 bg-white border-t border-slate-50">
      <MainPadding>
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-dark">
            Community Stories
          </h2>
          <p className="text-slate-500 mt-4 text-lg">
            Real people, real savings, real impact.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="bg-slate-50 p-8 rounded-3xl relative hover:shadow-lg transition-shadow duration-300"
            >
              <div className="absolute -top-6 left-8">
                <Image
                  src="/profile.jpg"
                  alt={t.name}
                  width={64}
                  height={64}
                  className="rounded-full border-4 border-white shadow-md object-cover"
                />
              </div>
              <div className="mt-8">
                <p className="text-slate-600 italic mb-6 leading-relaxed">
                  "{t.content}"
                </p>
                <div>
                  <h4 className="font-bold text-dark">{t.name}</h4>
                  <span
                    className={`text-xs font-bold uppercase px-2 py-1 rounded-full ${t.role === "Seller" ? "bg-orange-100 text-orange-600" : "bg-blue-100 text-blue-600"}`}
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